// Presentation choices carry only the existing plan inputs, never customer details.
const params=new URLSearchParams(location.search);
for(const id of ['businessScenario','anniversaryScenario','scenarioCalculator']){
 const link=document.getElementById(id),url=new URL(link.href);
 for(const key of ['view','age','ppt','term','bsa','mode','channel','existing'])if(params.has(key))url.searchParams.set(key,params.get(key));
 link.href=url.href;
}
