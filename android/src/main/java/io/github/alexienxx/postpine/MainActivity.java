package io.github.alexienxx.postpine;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.*;
import java.util.Collections;
import java.io.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final int SAVE = 41;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebView web;
    private File pending;
    private boolean busy;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        android.widget.FrameLayout surface = new android.widget.FrameLayout(this);
        surface.setBackgroundColor(0xfffcf9f2);
        surface.addView(web);
        setContentView(surface);
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        androidx.core.view.WindowInsetsControllerCompat bars =
            androidx.core.view.WindowCompat.getInsetsController(getWindow(), surface);
        bars.setAppearanceLightStatusBars(true);
        bars.setAppearanceLightNavigationBars(true);
        ViewCompat.setOnApplyWindowInsetsListener(surface, (v, insets) -> {
            androidx.core.graphics.Insets edges = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() |
                WindowInsetsCompat.Type.ime());
            v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        final WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                WebResourceResponse result = assets.shouldInterceptRequest(r.getUrl());
                if (result != null) return result;
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(ORIGIN + "/assets/index.html#")) return false;
                if (url.equals("https://buymeacoffee.com/xxalexien") && req.hasGesture()) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, req.getUrl())); }
                    catch (ActivityNotFoundException e) { notice("No browser available."); }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "PineFiles", Collections.singleton(ORIGIN),
                (view, msg, origin, main, reply) -> {
                    if (main && ORIGIN.equals(origin.toString()) && msg.getType()==WebMessageCompat.TYPE_STRING)
                        export(msg.getData(), reply);
                });
        } else notice("Update Android System WebView for downloads and sharing.");
        if (state!=null && state.getString("pending")!=null)
            pending = new File(getCacheDir(), "cards/" + state.getString("pending"));
        File[] old = new File(getCacheDir(),"cards").listFiles();
        if (old!=null) for (File f : old)
            if (!f.equals(pending) && f.lastModified()<System.currentTimeMillis()-86400000L) f.delete();
        web.loadUrl(ORIGIN + "/assets/index.html");
    }

    private void notice(String text) {
        Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }
    private void export(String value, JavaScriptReplyProxy reply) {
        if (busy || pending!=null) { reply.postMessage("Finish saving the previous file first."); return; }
        if (value==null || value.length()>34000000) { reply.postMessage("This file is too large."); return; }
        busy=true;
        io.execute(() -> {
            try {
                String[] parts=value.split("[|]",3);
                if (parts.length!=3 || !parts[0].matches("share|save") || !parts[1].matches("png|gif|webm|mp4"))
                    throw new IOException();
                String ext=parts[1], type=(ext.matches("png|gif")?"image/":"video/")+ext;
                byte[] bytes=Base64.decode(parts[2],Base64.NO_WRAP);
                File dir=new File(getCacheDir(),"cards");
                if (!dir.exists() && !dir.mkdirs()) throw new IOException();
                File f=File.createTempFile("Post-and-Pine-","."+ext,dir);
                try(FileOutputStream dst=new FileOutputStream(f)){ dst.write(bytes); }
                runOnUiThread(() -> {
                    busy=false;
                    if (isDestroyed() || isFinishing()) return;
                    try {
                        if ("share".equals(parts[0])) {
                            Uri uri=FileProvider.getUriForFile(this,getPackageName()+".files",f);
                            Intent send=new Intent(Intent.ACTION_SEND).setType(type)
                                .putExtra(Intent.EXTRA_STREAM,uri)
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            send.setClipData(ClipData.newRawUri("Post & Pine",uri));
                            startActivity(Intent.createChooser(send,"Share card"));
                            reply.postMessage("Choose an app to share this file.");
                        } else {
                            pending=f;
                            Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT)
                                .addCategory(Intent.CATEGORY_OPENABLE).setType(type)
                                .putExtra(Intent.EXTRA_TITLE,"Post-and-Pine."+ext);
                            startActivityForResult(save,SAVE);
                            reply.postMessage("Choose where to save your file.");
                        }
                    } catch (RuntimeException e) {
                        pending=null; reply.postMessage("No compatible app found.");
                    }
                });
            } catch (Exception e) {
                runOnUiThread(()->{busy=false;if(!isDestroyed())reply.postMessage("Could not prepare the file.");});
            }
        });
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        if (pending!=null) state.putString("pending",pending.getName());
        super.onSaveInstanceState(state);
    }
    private void status(String msg) {
        if (!isDestroyed()) {
            web.evaluateJavascript("document.getElementById('status').textContent="+org.json.JSONObject.quote(msg),null);
            notice(msg);
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if (request!=SAVE || pending==null) return;
        File f=pending;pending=null;
        if (result!=RESULT_OK || data==null || data.getData()==null) {
            f.delete();status("Save canceled.");return;
        }
        Uri target=data.getData();
        busy=true;
        io.execute(()->{
            try(InputStream input=new FileInputStream(f); OutputStream out=getContentResolver().openOutputStream(target,"w")){
                byte[] buffer=new byte[32768]; int n;
                while((n=input.read(buffer))!=-1) out.write(buffer,0,n);
                out.flush();
            } catch(Exception e) {
                f.delete();runOnUiThread(()->{busy=false;status("Could not save your file. Try another location.");});return;
            }
            f.delete();runOnUiThread(()->{busy=false;status("File saved.");});
        });
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){if(!$('shade').hidden){$('close').click();return true;}if(preview.classList.contains('full')){fullscreen(false);return true;}if(current>=0){$('back').click();return true;}return false})()",
            handled->{ if(!"true".equals(handled))finish(); });
    }
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){web.destroy();io.shutdown();super.onDestroy();}
}
