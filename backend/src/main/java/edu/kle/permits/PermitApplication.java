package edu.kle.permits;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication
public class PermitApplication { public static void main(String[] args) {
 String url=System.getenv("DB_URL");
 if(url!=null&&!url.isBlank())System.setProperty("DB_URL",DatabaseUrl.toJdbc(url));
 StartupWatchdog.start();
 SpringApplication app=new SpringApplication(PermitApplication.class);app.addListeners(new StartupWatchdog());app.run(args);
} }
