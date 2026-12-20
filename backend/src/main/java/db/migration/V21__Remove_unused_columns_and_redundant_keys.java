package db.migration;
import org.flywaydb.core.api.migration.*;
import java.sql.*;
import java.util.*;

/**
 * Remove schema leftovers that the application no longer uses. Records in other columns are kept.
 * - Sealed-credential columns (feature never wired in) and the old activation step columns.
 * - Foreign keys that repeat a stronger one: links to app_users where the column already references
 *   officers or users, and single application_id links already covered by an ownership key.
 * - The second unique index on app_users.email (the UNIQUE constraint remains).
 */
public class V21__Remove_unused_columns_and_redundant_keys extends BaseJavaMigration {
 public void migrate(Context context)throws Exception{
  Connection c=context.getConnection();DatabaseMetaData m=c.getMetaData();boolean upper=m.storesUpperCaseIdentifiers();
  String[][] redundant={
   {"assignments","officer_id","app_users"},{"corrections","officer_id","app_users"},{"inspections","inspector_id","app_users"},
   {"applications","user_id","app_users"},{"documents","uploaded_by","app_users"},
   {"payments","application_id","applications"},{"documents","application_id","applications"}};
  try(Statement s=c.createStatement()){
   for(String[] fk:redundant)for(String name:singleColumnKeys(m,c.getSchema(),upper,fk[0],fk[1],fk[2]))
    s.execute("ALTER TABLE "+fk[0]+" DROP CONSTRAINT \""+name.replace("\"","\"\"")+"\"");
   // In H2 the UNIQUE constraint reuses this index, so it is a duplicate only in PostgreSQL.
   if(m.getDatabaseProductName().equals("PostgreSQL"))s.execute("DROP INDEX IF EXISTS uq_app_users_email");
   s.execute("ALTER TABLE registration_requests DROP CONSTRAINT registration_state_v19");
   s.execute("ALTER TABLE registration_requests DROP CONSTRAINT registration_activation_digest");
   for(String col:List.of("credential_public_key","credential_private_key_enc","credential_kdf_salt","credential_iv","sealed_login_password","activation_hash","activation_expires_at","activated_at"))
    s.execute("ALTER TABLE registration_requests DROP COLUMN "+col);
   s.execute("ALTER TABLE registration_requests ADD CONSTRAINT registration_state_v21 CHECK ("
    +" (registration_status='PENDING' AND active_email IS NOT NULL AND user_id IS NULL AND approved_role IS NULL AND reviewed_at IS NULL AND reviewed_by IS NULL AND admin_remarks IS NULL)"
    +" OR (registration_status='APPROVED' AND active_email IS NOT NULL AND user_id IS NOT NULL AND approved_role IS NOT NULL AND reviewed_at IS NOT NULL AND reviewed_by IS NOT NULL)"
    +" OR (registration_status='REJECTED' AND active_email IS NULL AND user_id IS NULL AND approved_role IS NULL AND reviewed_at IS NOT NULL AND reviewed_by IS NOT NULL AND admin_remarks IS NOT NULL))");
   s.execute("ALTER TABLE app_users DROP COLUMN activation_pending");
  }
 }
 private static List<String> singleColumnKeys(DatabaseMetaData m,String schema,boolean upper,String table,String column,String target)throws SQLException{
  Map<String,List<String[]>> keys=new LinkedHashMap<>();
  try(ResultSet r=m.getImportedKeys(null,schema,upper?table.toUpperCase():table)){
   while(r.next())keys.computeIfAbsent(r.getString("FK_NAME"),k->new ArrayList<>()).add(new String[]{r.getString("FKCOLUMN_NAME"),r.getString("PKTABLE_NAME")});
  }
  List<String> names=new ArrayList<>();
  for(Map.Entry<String,List<String[]>> e:keys.entrySet()){List<String[]> cols=e.getValue();
   if(cols.size()==1&&cols.get(0)[0].equalsIgnoreCase(column)&&cols.get(0)[1].equalsIgnoreCase(target))names.add(e.getKey());}
  return names;
 }
}
