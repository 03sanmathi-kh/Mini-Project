package edu.kle.permits;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class DatabaseUrlTest {
 @Test void convertsHostingAddresses(){
  String expected="jdbc:postgresql://ep-a-1.ap-southeast-1.aws.neon.tech/neondb?user=owner&password=p%40s%2Bs&sslmode=require&channelBinding=require";
  String neon="postgresql://owner:p%40s+s@ep-a-1-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
  assertEquals(expected,DatabaseUrl.toJdbc(neon));
  assertEquals(expected,DatabaseUrl.toJdbc(" psql '"+neon+"'\n"));
  assertEquals("jdbc:postgresql://localhost:5432/db",DatabaseUrl.toJdbc("postgres://localhost:5432/db"));
 }
 @Test void keepsJdbcAddressesAndNeverRepeatsBadValues(){
  assertEquals("jdbc:postgresql://db:5432/permits",DatabaseUrl.toJdbc("jdbc:postgresql://db:5432/permits"));
  var error=assertThrows(IllegalArgumentException.class,()->DatabaseUrl.toJdbc("secret-value"));assertFalse(error.getMessage().contains("secret-value"));
 }
}
