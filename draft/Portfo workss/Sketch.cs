// C# port of scripts/sketch.py (XDoG line art), so it runs without Python.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Sketch
{
    static float[] Blur(float[] src, int w, int h, double sigma)
    {
        int r = (int)Math.Ceiling(sigma * 4);
        var k = new float[2 * r + 1]; double sum = 0;
        for (int i = -r; i <= r; i++) { k[i + r] = (float)Math.Exp(-i * i / (2 * sigma * sigma)); sum += k[i + r]; }
        for (int i = 0; i < k.Length; i++) k[i] /= (float)sum;
        var tmp = new float[w * h]; var dst = new float[w * h];
        System.Threading.Tasks.Parallel.For(0, h, y => {
            for (int x = 0; x < w; x++) { float a = 0;
                for (int i = -r; i <= r; i++) { int xx = Math.Min(w - 1, Math.Max(0, x + i)); a += src[y * w + xx] * k[i + r]; }
                tmp[y * w + x] = a; } });
        System.Threading.Tasks.Parallel.For(0, h, y => {
            for (int x = 0; x < w; x++) { float a = 0;
                for (int i = -r; i <= r; i++) { int yy = Math.Min(h - 1, Math.Max(0, y + i)); a += tmp[yy * w + x] * k[i + r]; }
                dst[y * w + x] = a; } });
        return dst;
    }

    public static string Run(string source, string output, int size, int supersample, double sigma, double kk,
                             double tau, double phi, double eps, double cut, int despeckle, int weight)
    {
        var raw = new Bitmap(source);
        int work = size * Math.Max(1, supersample);
        int wh = (int)Math.Round(raw.Height * (double)work / raw.Width);
        var img = new Bitmap(work, wh, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(img)) {
            g.Clear(Color.White); // transparent cut-out ground becomes white paper
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.DrawImage(raw, 0, 0, work, wh);
        }
        raw.Dispose();
        int w = img.Width, h = img.Height;
        var bd = img.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var px = new byte[w * h * 4]; Marshal.Copy(bd.Scan0, px, 0, px.Length); img.UnlockBits(bd); img.Dispose();

        // grayscale + autocontrast (1% cutoff each end)
        var gray = new float[w * h]; var hist = new int[256];
        for (int i = 0; i < w * h; i++) { int l = (int)(0.299 * px[i*4+2] + 0.587 * px[i*4+1] + 0.114 * px[i*4]); gray[i] = l; hist[l]++; }
        int cutN = w * h / 100, lo = 0, hi = 255, c = 0;
        for (; lo < 255; lo++) { c += hist[lo]; if (c > cutN) break; }
        c = 0; for (; hi > 0; hi--) { c += hist[hi]; if (c > cutN) break; }
        float span = Math.Max(1, hi - lo);
        for (int i = 0; i < gray.Length; i++) gray[i] = Math.Min(1f, Math.Max(0f, (gray[i] - lo) / span));

        var g1 = Blur(gray, w, h, sigma); var g2 = Blur(gray, w, h, sigma * kk);
        var lines = new bool[w * h];
        for (int i = 0; i < lines.Length; i++) {
            double d = g1[i] - tau * g2[i];
            double s = d >= eps ? 1.0 : 1.0 + Math.Tanh(phi * (d - eps));
            lines[i] = s < cut;
        }

        // despeckle: drop 4-connected blobs smaller than `despeckle`
        if (despeckle > 0) {
            var seen = new bool[w * h]; var stack = new Stack<int>(); var blob = new List<int>();
            for (int i = 0; i < lines.Length; i++) {
                if (!lines[i] || seen[i]) continue;
                blob.Clear(); stack.Push(i); seen[i] = true;
                while (stack.Count > 0) { int p = stack.Pop(); blob.Add(p); int x = p % w, y = p / w;
                    if (x > 0 && lines[p-1] && !seen[p-1]) { seen[p-1] = true; stack.Push(p-1); }
                    if (x < w-1 && lines[p+1] && !seen[p+1]) { seen[p+1] = true; stack.Push(p+1); }
                    if (y > 0 && lines[p-w] && !seen[p-w]) { seen[p-w] = true; stack.Push(p-w); }
                    if (y < h-1 && lines[p+w] && !seen[p+w]) { seen[p+w] = true; stack.Push(p+w); } }
                if (blob.Count < despeckle) foreach (var p in blob) lines[p] = false;
            }
        }
        if (weight > 0) {
            var d2 = new bool[w * h];
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { if (!lines[y*w+x]) continue;
                for (int dy = 0; dy < weight; dy++) for (int dx = 0; dx < weight; dx++) {
                    int xx = x + dx - weight/2, yy = y + dy - weight/2;
                    if (xx >= 0 && yy >= 0 && xx < w && yy < h) d2[yy*w+xx] = true; } }
            lines = d2;
        }

        int ink = 0;
        var outPx = new byte[w * h * 4];
        for (int i = 0; i < lines.Length; i++) if (lines[i]) { outPx[i*4+3] = 255; ink++; }
        var big = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        var ob = big.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(outPx, 0, ob.Scan0, outPx.Length); big.UnlockBits(ob);

        int oh = (int)Math.Round(h * (double)size / w);
        var outImg = new Bitmap(size, oh, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(outImg)) {
            g.Clear(Color.Transparent);
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.CompositingMode = CompositingMode.SourceCopy;
            g.DrawImage(big, 0, 0, size, oh);
        }
        big.Dispose();
        outImg.Save(output, ImageFormat.Png); outImg.Dispose();
        return string.Format("wrote {0} {1}x{2} ink {3:F1}%", output, size, oh, 100.0 * ink / lines.Length);
    }
}
