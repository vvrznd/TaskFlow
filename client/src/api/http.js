const API='http://localhost:3000/api';
export async function request(path, options={}) {
  const response=await fetch(`${API}${path}`,{...options,credentials:'include',headers:{'Content-Type':'application/json',...(options.headers||{})}});
  if(response.status===204) return null;
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.message||'Ошибка запроса');
  return data;
}
