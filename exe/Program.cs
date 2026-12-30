// 生境二十三处 Voxel Habitats: Windows desktop shell (VoxelHabitats.exe), built by exe/build.ps1 with the C# compiler
// that ships with the .NET Framework (C# 5).
//
// The game is the folder site/ (a home page and twenty-three single-file habitats), embedded as a zip together with the WebView2
// .NET libraries and WebView2's small native loader. On start they are written to %LOCALAPPDATA%\VoxelHabitats and
// the home page opens in WebView2 (the Edge engine that Windows 10/11 already has) under a fixed https host name, so the
// game's saved progress (localStorage) is kept between runs.
//
// F11 or Alt+Enter toggles borderless fullscreen. --debug-port=N opens
// Chromium's remote debugging port and DevTools, for testing; --data=FOLDER keeps the saves somewhere else.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

// shown in the exe's file properties and in Task Manager (the version numbers come from package.json at build time)
[assembly: AssemblyTitle("生境二十三处")]
[assembly: AssemblyDescription("生境二十三处：全用小方块搭成的二十三处真实生境（Windows 桌面版）")]
[assembly: AssemblyProduct("生境二十三处")]

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        // the WebView2 .NET libraries travel inside this exe as resources
        AppDomain.CurrentDomain.AssemblyResolve += (s, e) =>
        {
            byte[] bytes = Resource(new AssemblyName(e.Name).Name + ".dll");
            return bytes == null ? null : Assembly.Load(bytes);
        };
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Run(args);
    }

    // kept out of Main so that nothing touches a WebView2 type before the resolver above is in place
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run(string[] args)
    {
        Application.Run(new GameForm(args));
    }

    public static byte[] Resource(string name)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (s == null) return null;
            byte[] b = new byte[s.Length];
            int n = 0;
            while (n < b.Length)
            {
                int r = s.Read(b, n, b.Length - n);
                if (r <= 0) break;
                n += r;
            }
            return b;
        }
    }
}

class GameForm : Form
{
    const string Host = "voxel-habitats.game";
    string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "VoxelHabitats");
    readonly WebView2 web;
    readonly int debugPort;
    bool full;
    DateTime lastToggle;
    FormWindowState savedState;
    Rectangle savedBounds;

    // F11 / Alt+Enter: the page sees these keys first, so it asks the window to toggle fullscreen
    const string KeysScript = "addEventListener('keydown', function (e) { if (e.repeat) return;"
        + " if (e.key === 'F11' || (e.key === 'Enter' && e.altKey)) { e.preventDefault(); e.stopImmediatePropagation(); chrome.webview.postMessage('fullscreen'); } }, true);";

    public GameForm(string[] args)
    {
        foreach (string a in args)
            if (a.StartsWith("--debug-port=")) int.TryParse(a.Substring("--debug-port=".Length), out debugPort);
            else if (a.StartsWith("--data=")) root = Path.GetFullPath(a.Substring("--data=".Length));
        Text = "生境二十三处";
        BackColor = Color.FromArgb(0xdc, 0xec, 0xef);
        ClientSize = new Size(1280, 720);
        MinimumSize = new Size(640, 400);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;
        byte[] ico = Program.Resource("icon.ico");
        if (ico != null) Icon = new Icon(new MemoryStream(ico));
        web = new WebView2();
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        Load += async (s, e) => await Start();
    }

    async Task Start()
    {
        try
        {
            string app = Path.Combine(root, "app"), bin = Path.Combine(root, "bin");
            Directory.CreateDirectory(app);
            Directory.CreateDirectory(bin);
            using (ZipArchive zip = new ZipArchive(new MemoryStream(Program.Resource("site.zip"))))
                foreach (ZipArchiveEntry en in zip.Entries)
                    using (Stream s = en.Open())
                    using (MemoryStream m = new MemoryStream())
                    {
                        s.CopyTo(m);
                        WriteIfChanged(Path.Combine(app, en.Name), m.ToArray());
                    }
            WriteIfChanged(Path.Combine(root, "THIRD-PARTY-NOTICES.txt"), Program.Resource("notices.txt"));
            WriteIfChanged(Path.Combine(bin, "WebView2Loader.dll"), Program.Resource("WebView2Loader.dll"));
            CoreWebView2Environment.SetLoaderDllFolderPath(bin);
            // heavy on integrated graphics: on a laptop with two graphics cards, ask for the faster one
            string flags = "--force_high_performance_gpu" + (debugPort > 0 ? " --remote-debugging-port=" + debugPort : "");
            CoreWebView2EnvironmentOptions options = new CoreWebView2EnvironmentOptions(flags);
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(root, "data"), options);
            await web.EnsureCoreWebView2Async(env);
            CoreWebView2 core = web.CoreWebView2;
            CoreWebView2Settings st = core.Settings;
            // a game, not a browser: no context menu, no zoom, no reload or find shortcuts
            st.AreDefaultContextMenusEnabled = false;
            st.AreDevToolsEnabled = debugPort > 0;
            st.AreBrowserAcceleratorKeysEnabled = debugPort > 0;
            st.IsZoomControlEnabled = false;
            st.IsPinchZoomEnabled = false;
            st.IsSwipeNavigationEnabled = false;
            st.IsStatusBarEnabled = false;
            st.IsGeneralAutofillEnabled = false;
            st.IsPasswordAutosaveEnabled = false;
            core.SetVirtualHostNameToFolderMapping(Host, app, CoreWebView2HostResourceAccessKind.Deny);
            // links out of the game open in the real browser; the licence text is a file on disk
            core.NewWindowRequested += (s, e) => { e.Handled = true; OpenInBrowser(new Uri(e.Uri).Host == Host ? Path.Combine(root, "THIRD-PARTY-NOTICES.txt") : e.Uri); };
            core.NavigationStarting += (s, e) => { if (e.Uri.StartsWith("http") && new Uri(e.Uri).Host != Host) { e.Cancel = true; OpenInBrowser(e.Uri); } };
            core.ContainsFullScreenElementChanged += (s, e) => SetFull(core.ContainsFullScreenElement);
            core.WebMessageReceived += (s, e) => { if (e.TryGetWebMessageAsString() == "fullscreen") ToggleFull(); };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(KeysScript);
            core.Navigate("https://" + Host + "/index.html");
            web.Focus();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            DialogResult r = MessageBox.Show(this,
                "需要 Microsoft Edge WebView2 运行时（Windows 10 和 11 一般已经自带）。\n\n点「确定」打开微软的下载页，装好后再打开一次。",
                "生境二十三处", MessageBoxButtons.OKCancel, MessageBoxIcon.Information);
            if (r == DialogResult.OK) OpenInBrowser("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "没能启动：\n\n" + ex.Message, "生境二十三处", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    // a copy of the game that is already running may hold the loader dll open: skip the write when nothing changed
    static void WriteIfChanged(string path, byte[] data)
    {
        if (data == null) throw new FileNotFoundException("missing embedded resource", path);
        if (File.Exists(path))
        {
            byte[] old = File.ReadAllBytes(path);
            bool same = old.Length == data.Length;
            for (int i = 0; same && i < old.Length; i++) same = old[i] == data[i];
            if (same) return;
        }
        File.WriteAllBytes(path, data);
    }

    static void OpenInBrowser(string url)
    {
        try { Process.Start(url); } catch (Exception) { }
    }

    // the same keys while the window itself has focus (e.g. before the page has loaded)
    protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
    {
        if (keyData == Keys.F11 || keyData == (Keys.Alt | Keys.Enter))
        {
            ToggleFull();
            return true;
        }
        return base.ProcessCmdKey(ref msg, keyData);
    }

    // one key press can arrive by both routes: let only the first one count
    void ToggleFull()
    {
        if ((DateTime.UtcNow - lastToggle).TotalMilliseconds < 300) return;
        lastToggle = DateTime.UtcNow;
        SetFull(!full);
    }

    void SetFull(bool on)
    {
        if (on == full) return;
        full = on;
        if (on)
        {
            savedState = WindowState;
            WindowState = FormWindowState.Normal;
            savedBounds = Bounds;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = Screen.FromControl(this).Bounds;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = savedBounds;
            WindowState = savedState;
        }
    }
}
