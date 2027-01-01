package in.adi.dacha;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.database.sqlite.SQLiteDatabase;
import android.database.Cursor;
import android.util.*;
import java.io.*;
import org.json.*;
public class Main extends Activity {
 WebView web;
 volatile SQLiteDatabase db;
 AtomicFile library;
 File file(String s){return new File(getFilesDir(),s);}
 public void onCreate(Bundle b){
  super.onCreate(b);
  library=new AtomicFile(file("library.json"));
  if(android.os.Build.VERSION.SDK_INT>=31)configureSplash();
  web=new WebView(this);
  getWindow().getDecorView().setSystemUiVisibility(8208);
  web.setBackgroundColor(0xfff8f5ed);
  android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
  frame.setBackgroundColor(0xfff8f5ed);
  frame.addView(web);
  frame.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return WindowInsets.CONSUMED;
  });
  web.getSettings().setJavaScriptEnabled(true);
  web.setWebViewClient(new WebViewClient(){
   public void onPageFinished(WebView v,String url){
    v.postVisualStateCallback(0,new WebView.VisualStateCallback(){
     public void onComplete(long id){revealLibrary();}
    });
   }
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  web.addJavascriptInterface(new Bridge(),"Desk");
  setContentView(frame);
  web.loadUrl("file:///android_asset/index.html");
  new Thread(()->{
   try{
    File dest=file("words3.db"),tmp=file("temp");
    if(!dest.exists()){
     try(InputStream in=getAssets().open("lexicon.db");OutputStream out=new FileOutputStream(tmp)){copy(in,out);}
     if(!tmp.renameTo(dest))throw new IOException();
    }
    db=SQLiteDatabase.openDatabase(dest.getPath(),null,SQLiteDatabase.OPEN_READONLY);
   }catch(Exception e){Log.e("bibiliorium","dictionary",e);}
  }).start();
 }
 // Use only the system splash on Android 12+. Wait for the first rendered
 // library frame, with a timeout in case WebView does not report readiness.
 private boolean ready;
 private Runnable dismissSplash;
 @android.annotation.TargetApi(31)
 private void configureSplash(){
  getSplashScreen().setOnExitAnimationListener(view->{
   dismissSplash=()->view.animate().alpha(0f).setDuration(180).withEndAction(view::remove).start();
   if(ready)revealLibrary();
   else view.postDelayed(this::revealLibrary,1200);
  });
 }
 private void revealLibrary(){
  ready=true;
  if(dismissSplash!=null){
   dismissSplash.run();
   dismissSplash=null;
  }
 }
 void copy(InputStream i,OutputStream o)throws IOException{
  byte[] buf=new byte[32768];int n;
  while((n=i.read(buf))!=-1)o.write(buf,0,n);
 }
 public void onBackPressed(){web.evaluateJavascript("back()",null);}
 protected void onDestroy(){if(db!=null)db.close();super.onDestroy();}
 public class Bridge{
  @JavascriptInterface public void tick(){runOnUiThread(()->web.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK));}
  @JavascriptInterface public String license()throws IOException{try(InputStream in=getAssets().open("WordNet.txt")){ByteArrayOutputStream out=new ByteArrayOutputStream();copy(in,out);return out.toString("UTF-8");}}
  @JavascriptInterface public void close(){runOnUiThread(()->finish());}
  @JavascriptInterface public String read()throws IOException{return library.getBaseFile().exists()?new String(library.readFully(),"UTF-8"):"";}
  @JavascriptInterface public boolean write(String json){
   FileOutputStream out=null;
   try{out=library.startWrite();out.write(json.getBytes("UTF-8"));library.finishWrite(out);return true;}
   catch(Exception e){library.failWrite(out);return false;}
  }
  @JavascriptInterface public String lookup(String q){
   if(db==null)return "null";
   JSONArray a=new JSONArray();
   try(Cursor c=db.rawQuery("select term,senses from lex where term>=? and term<? order by term limit 12",new String[]{q,q+"\uffff"})){
    while(c.moveToNext())a.put(new JSONArray().put(c.getString(0)).put(q.equals(c.getString(0))?c.getString(1):"[]"));
   }return a.toString();
  }
 }
}
