package edu.kle.permits;

import java.util.Map;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationListener;

/** If startup stalls, prints where every thread is waiting, so a slow host's logs show the cause. */
final class StartupWatchdog implements ApplicationListener<ApplicationReadyEvent> {
 private static volatile boolean ready;
 static void start(){
  Thread t=new Thread(()->{
   long began=System.currentTimeMillis();
   for(int round=1;round<=5&&!ready;round++){
    try{Thread.sleep(60_000);}catch(InterruptedException e){return;}
    if(ready)return;
    StringBuilder out=new StringBuilder("\n=== STARTUP WATCHDOG: not ready after "+(System.currentTimeMillis()-began)/1000+" s; thread stacks follow ===\n");
    Runtime r=Runtime.getRuntime();out.append("heap used MB: ").append((r.totalMemory()-r.freeMemory())>>20).append(" of max ").append(r.maxMemory()>>20).append('\n');
    for(Map.Entry<Thread,StackTraceElement[]> e:Thread.getAllStackTraces().entrySet()){
     StackTraceElement[] stack=e.getValue();if(stack.length==0)continue;
     out.append("--- ").append(e.getKey().getName()).append(" (").append(e.getKey().getState()).append(")\n");
     for(int i=0;i<Math.min(stack.length,40);i++)out.append("    at ").append(stack[i]).append('\n');
    }
    System.out.println(out);System.out.flush();
   }
  },"startup-watchdog");
  t.setDaemon(true);t.start();
 }
 @Override public void onApplicationEvent(ApplicationReadyEvent event){ready=true;System.out.println("=== PermitWorks is ready ===");}
}
