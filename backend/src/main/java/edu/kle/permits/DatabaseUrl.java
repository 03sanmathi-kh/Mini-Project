package edu.kle.permits;

/** Accepts the database address exactly as hosting dashboards show it (postgresql://user:password@host/db). */
final class DatabaseUrl {
 private DatabaseUrl(){}
 static String toJdbc(String value){
  String url=value.strip();
  if(url.startsWith("psql "))url=url.substring(5).strip();
  if(url.length()>1&&(url.startsWith("'")&&url.endsWith("'")||url.startsWith("\"")&&url.endsWith("\"")))url=url.substring(1,url.length()-1).strip();
  if(url.startsWith("jdbc:"))return url;
  String rest;
  if(url.startsWith("postgresql://"))rest=url.substring(13);else if(url.startsWith("postgres://"))rest=url.substring(11);
  else throw new IllegalArgumentException("DB_URL must start with postgresql:// or jdbc:postgresql://");
  int query=rest.indexOf('?');String parameters=query<0?"":rest.substring(query+1),location=query<0?rest:rest.substring(0,query);
  int at=location.lastIndexOf('@');String login="";
  if(at>=0){String info=location.substring(0,at).replace("+","%2B").replace("&","%26");location=location.substring(at+1);int colon=info.indexOf(':');login="user="+(colon<0?info:info.substring(0,colon))+(colon<0?"":"&password="+info.substring(colon+1));}
  // Migrations need a direct connection, not Neon's pooled address.
  location=location.replaceFirst("^([^./]+)-pooler\\.","$1.");
  parameters=parameters.replace("channel_binding=","channelBinding=");
  String all=login+(login.isEmpty()||parameters.isEmpty()?"":"&")+parameters;
  return "jdbc:postgresql://"+location+(all.isEmpty()?"":"?"+all);
 }
}
