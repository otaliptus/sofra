export function photoStore() {
  let opened;
  function open(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('sofra-simit-album',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true});
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();opened=null;};
        db.onclose=()=>{opened=null;};
        resolve(db);
      };
      request.onerror=()=>reject(request.error);
    }).catch(error=>{opened=null;throw error;});
  }
  return async (action,record)=>{
    const db=await (opened??=open());
    // Store PNG bytes for WebKit sessions that reject IndexedDB Blob writes.
    let entry;
    if(action==='keep'){
      const {blob,...rest}=record;
      entry={...rest,bytes:await blob.arrayBuffer(),type:blob.type};
    }
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('photos',action==='keep'?'readwrite':'readonly'),store=tx.objectStore('photos');
      let result;
      if(action==='list'){
        result=[];
        const request=store.openCursor(null,'prev');
        request.onsuccess=()=>{
          const cursor=request.result;if(!cursor)return;
          result.push({id:cursor.primaryKey,thumb:cursor.value.thumb});cursor.continue();
        };
      }else{
        const request=action==='keep'?store.add(entry):store.get(record);
        request.onsuccess=()=>{
          result=request.result;
          if(action==='get'&&result?.bytes){
            result.blob=new Blob([result.bytes],{type:result.type});delete result.bytes;
          }
        };
      }
      tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
  };
}
