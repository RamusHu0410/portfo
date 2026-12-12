// Stippled (dot) portrait generator. Compiled and driven by run-stipple.ps1.
//
// 1. Builds a tone map (0 = paper, 1 = solid ink) from the photo, then edits it
//    with a list of operations: cut the figure out, paint over regions, add lines.
// 2. Places dots with weighted Lloyd relaxation (weighted Voronoi stippling), so
//    they sit evenly and denser where the tone is darker.
// 3. Sizes each dot so its ink matches the tone of the patch it stands for, and
//    writes black dots on a transparent ground.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;

public static class Stipple
{
    static int W;          // working map is W x W
    static float S;        // working pixels per photo pixel
    static float BX, BY;   // top-left of the box, in photo pixels
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;

    static float F(string s) { return float.Parse(s, Inv); }

    // ---- paths --------------------------------------------------------------
    static GraphicsPath ParsePath(string d)
    {
        var p = new GraphicsPath();
        var tok = Regex.Matches(d, @"[MLQCZ]|-?\d+(\.\d+)?");
        int i = 0; float cx = 0, cy = 0, sx = 0, sy = 0;
        Func<float, float> X = v => (v - BX) * S;
        Func<float, float> Y = v => (v - BY) * S;
        Func<float> N = () => F(tok[i++].Value);
        while (i < tok.Count)
        {
            string c = tok[i++].Value;
            if (c == "M") { cx = N(); cy = N(); sx = cx; sy = cy; p.StartFigure(); }
            else if (c == "L") { float x = N(), y = N(); p.AddLine(X(cx), Y(cy), X(x), Y(y)); cx = x; cy = y; }
            else if (c == "Q")
            {
                float qx = N(), qy = N(), x = N(), y = N();
                p.AddBezier(X(cx), Y(cy), X(cx + 2f / 3 * (qx - cx)), Y(cy + 2f / 3 * (qy - cy)),
                            X(x + 2f / 3 * (qx - x)), Y(y + 2f / 3 * (qy - y)), X(x), Y(y));
                cx = x; cy = y;
            }
            else if (c == "C")
            {
                float x1 = N(), y1 = N(), x2 = N(), y2 = N(), x = N(), y = N();
                p.AddBezier(X(cx), Y(cy), X(x1), Y(y1), X(x2), Y(y2), X(x), Y(y)); cx = x; cy = y;
            }
            else if (c == "Z") { p.CloseFigure(); cx = sx; cy = sy; }
        }
        return p;
    }

    static float[] Raster(GraphicsPath path, float strokeWidth)
    {
        using (var bmp = new Bitmap(W, W, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.Black);
            if (strokeWidth > 0)
                using (var pen = new Pen(Color.White, strokeWidth * S) { StartCap = LineCap.Round, EndCap = LineCap.Round, LineJoin = LineJoin.Round })
                    g.DrawPath(pen, path);
            else
                g.FillPath(Brushes.White, path);
            return Channel(bmp, 2);
        }
    }

    static float[] Channel(Bitmap bmp, int ch)
    {
        var data = bmp.LockBits(new Rectangle(0, 0, bmp.Width, bmp.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var bytes = new byte[data.Stride * bmp.Height];
        Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
        bmp.UnlockBits(data);
        var a = new float[bmp.Width * bmp.Height];
        for (int y = 0; y < bmp.Height; y++)
            for (int x = 0; x < bmp.Width; x++)
                a[y * bmp.Width + x] = bytes[y * data.Stride + x * 4 + ch] / 255f;
        return a;
    }

    static float[] Blur(float[] src, float sigma)
    {
        if (sigma <= 0) return (float[])src.Clone();
        int r = (int)Math.Ceiling(sigma * 3);
        var k = new float[2 * r + 1]; float sum = 0;
        for (int i = -r; i <= r; i++) { k[i + r] = (float)Math.Exp(-i * i / (2 * sigma * sigma)); sum += k[i + r]; }
        for (int i = 0; i < k.Length; i++) k[i] /= sum;
        var tmp = new float[src.Length]; var dst = new float[src.Length];
        for (int y = 0; y < W; y++)
            for (int x = 0; x < W; x++)
            {
                float v = 0;
                for (int i = -r; i <= r; i++) { int xx = Math.Min(W - 1, Math.Max(0, x + i)); v += src[y * W + xx] * k[i + r]; }
                tmp[y * W + x] = v;
            }
        for (int y = 0; y < W; y++)
            for (int x = 0; x < W; x++)
            {
                float v = 0;
                for (int i = -r; i <= r; i++) { int yy = Math.Min(W - 1, Math.Max(0, y + i)); v += tmp[yy * W + x] * k[i + r]; }
                dst[y * W + x] = v;
            }
        return dst;
    }

    // Mean of the map over a rectangle given in photo pixels, "x0,y0,x1,y1".
    static float Sample(float[] t, string rect)
    {
        var v = rect.Split(',');
        int x0 = (int)((F(v[0]) - BX) * S), y0 = (int)((F(v[1]) - BY) * S);
        int x1 = (int)((F(v[2]) - BX) * S), y1 = (int)((F(v[3]) - BY) * S);
        double s = 0; int n = 0;
        for (int y = Math.Max(0, y0); y < Math.Min(W, y1); y++)
            for (int x = Math.Max(0, x0); x < Math.Min(W, x1); x++) { s += t[y * W + x]; n++; }
        return n > 0 ? (float)(s / n) : 0;
    }

    static float Value(float[] t, string s) { return s.StartsWith("@") ? Sample(t, s.Substring(1)) : F(s); }

    // ---- main ---------------------------------------------------------------
    public static string Run(string photo, float bx, float by, float bs, int work, string[] ops,
        int count, int iterations, float densityExp, float rMin, float rMax,
        float fadeStart, float fadeEnd, float circle, string outPng, int outSize, string tonePng, int seed)
    {
        W = work; S = work / bs; BX = bx; BY = by;
        var log = new StringBuilder();
        var t = new float[W * W];
        var body = new float[W * W];
        bool anyMask = false;

        foreach (var op in ops)
        {
            var f = op.Split('|');
            string kind = f[0];
            if (kind == "photo")
            {
                // photo|black|white|gamma|smooth  : tone = ((1-lum) - white) / (black - white), ^gamma
                using (var src = (Bitmap)Image.FromFile(photo))
                using (var bmp = new Bitmap(W, W, PixelFormat.Format32bppArgb))
                using (var g = Graphics.FromImage(bmp))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.DrawImage(src, new Rectangle(0, 0, W, W), new RectangleF(bx, by, bs, bs), GraphicsUnit.Pixel);
                    var R = Channel(bmp, 2); var G = Channel(bmp, 1); var B = Channel(bmp, 0);
                    float black = F(f[1]), white = F(f[2]), gamma = F(f[3]);
                    for (int i = 0; i < t.Length; i++)
                    {
                        float lum = 0.2126f * R[i] + 0.7152f * G[i] + 0.0722f * B[i];
                        float v = ((1 - lum) - white) / (black - white);
                        t[i] = (float)Math.Pow(Math.Max(0, Math.Min(1, v)), gamma);
                    }
                }
                float smooth = F(f[4]) * S;
                if (smooth > 0) t = Blur(t, smooth);
                continue;
            }
            if (kind == "probe") { log.AppendFormat(Inv, "probe {0}: {1:0.000}\n", f[1], Sample(t, f[2])); continue; }
            string path = f[f.Length - 1];
            var gp = ParsePath(path);
            if (kind == "mask")
            {
                var m = Raster(gp, 0); anyMask = true;
                for (int i = 0; i < t.Length; i++) body[i] = Math.Max(body[i], m[i]);
            }
            else if (kind == "unmask")
            {
                var m = Raster(gp, 0);
                for (int i = 0; i < t.Length; i++) body[i] = Math.Min(body[i], 1 - m[i]);
            }
            else if (kind == "inpaint")
            {
                // inpaint|sigma|path : fill the region from its surroundings (normalised blur,
                // widening until every pixel has enough known neighbours), feathered in.
                float sigma = F(f[1]) * S;
                var m = Raster(gp, 0);
                var keep = new float[t.Length]; var wt = new float[t.Length];
                for (int i = 0; i < t.Length; i++) { wt[i] = m[i] > 0.01f ? 0 : 1; keep[i] = t[i] * wt[i]; }
                var fillv = new float[t.Length]; var done = new bool[t.Length];
                for (float s = sigma; ; s *= 1.6f)
                {
                    var a = Blur(keep, s); var b = Blur(wt, s); bool left = false;
                    for (int i = 0; i < t.Length; i++)
                        if (m[i] > 0 && !done[i]) { if (b[i] > 0.08f || s > 60 * S) { fillv[i] = a[i] / Math.Max(b[i], 1e-4f); done[i] = true; } else left = true; }
                    if (!left) break;
                }
                // Feather inward, so the patch meets its surroundings without a seam.
                var inner = Blur(m, 2.5f * S);
                for (int i = 0; i < t.Length; i++)
                {
                    if (!done[i]) continue;
                    float w = Math.Min(1, Math.Max(0, (inner[i] - 0.15f) / 0.6f));
                    t[i] = t[i] * (1 - w) + fillv[i] * w;
                }
            }
            else if (kind == "gamma")
            {
                // gamma|g|feather|path : lighten (g > 1) or darken the region's tones, feathered in
                float gm = F(f[1]); var m = Raster(gp, 0); var soft = Blur(m, F(f[2]) * S);
                for (int i = 0; i < t.Length; i++)
                    if (soft[i] > 0) t[i] = t[i] * (1 - soft[i]) + (float)Math.Pow(t[i], gm) * soft[i];
            }
            else if (kind == "smooth")
            {
                // smooth|sigma|path : soften the region (skin)
                var m = Raster(gp, 0); var bl = Blur(t, F(f[1]) * S);
                for (int i = 0; i < t.Length; i++) t[i] = t[i] * (1 - m[i]) + bl[i] * m[i];
            }
            else if (kind == "shade")
            {
                // shade|base|edge|sigma|path : paint a rounded form; darker toward its edges
                float bas = Value(t, f[1]), edge = F(f[2]), sigma = F(f[3]) * S;
                var m = Raster(gp, 0); var bm = Blur(m, sigma); var soft = Blur(m, 2f * S);
                for (int i = 0; i < t.Length; i++)
                {
                    float w = Math.Max(m[i], soft[i]);
                    if (w <= 0) continue;
                    float v = Math.Min(1, bas + edge * Math.Max(0, 1 - bm[i] * 1.6f));
                    t[i] = t[i] * (1 - w) + v * w;
                }
                log.AppendFormat(Inv, "shade base {0:0.000}\n", bas);
            }
            else if (kind == "line" || kind == "fill" || kind == "lift")
            {
                // line|tone|width|blur|path , fill|tone|blur|path , lift|amount|blur|path
                bool isLine = kind == "line";
                float tone = Value(t, f[1]);
                float width = isLine ? F(f[2]) : 0;
                float blur = F(f[isLine ? 3 : 2]) * S;
                var m = Raster(gp, width);
                if (blur > 0) m = Blur(m, blur);
                for (int i = 0; i < t.Length; i++)
                {
                    if (kind == "lift") t[i] = Math.Max(0, t[i] - tone * m[i]);
                    else t[i] = Math.Max(t[i], tone * m[i]);
                }
            }
            else throw new Exception("unknown op " + kind);
        }

        // Cut out the figure, then fade the bottom and the corners outside the round mount.
        for (int y = 0; y < W; y++)
            for (int x = 0; x < W; x++)
            {
                int i = y * W + x;
                if (anyMask) t[i] *= body[i];
                float yr = (y + 0.5f) / W;
                float fy = yr <= fadeStart ? 1 : yr >= fadeEnd ? 0 : 1 - (yr - fadeStart) / (fadeEnd - fadeStart);
                float dx = (x + 0.5f) / W - 0.5f, dy = yr - 0.5f;
                float d = (float)Math.Sqrt(dx * dx + dy * dy);
                float fc = d <= circle - 0.04f ? 1 : d >= circle ? 0 : (circle - d) / 0.04f;
                t[i] *= fy * fy * (3 - 2 * fy) * fc;
            }

        if (!string.IsNullOrEmpty(tonePng))
            using (var bmp = new Bitmap(W, W, PixelFormat.Format24bppRgb))
            {
                for (int y = 0; y < W; y++)
                    for (int x = 0; x < W; x++) { int v = 255 - (int)(255 * t[y * W + x]); bmp.SetPixel(x, y, Color.FromArgb(v, v, v)); }
                bmp.Save(tonePng);
            }

        // ---- stipple --------------------------------------------------------
        var rho = new float[t.Length];
        var active = new List<int>();
        double mass = 0;
        for (int i = 0; i < t.Length; i++)
            if (t[i] > 0.004f) { rho[i] = (float)Math.Pow(t[i], densityExp); active.Add(i); mass += rho[i]; }
        var cdf = new double[active.Count]; double acc = 0;
        for (int k = 0; k < active.Count; k++) { acc += rho[active[k]]; cdf[k] = acc; }
        var rnd = new Random(seed);
        Func<PointF> spawn = () =>
        {
            double u = rnd.NextDouble() * acc;
            int lo = 0, hi = cdf.Length - 1;
            while (lo < hi) { int mid = (lo + hi) / 2; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
            int p = active[lo];
            return new PointF(p % W + (float)rnd.NextDouble(), p / W + (float)rnd.NextDouble());
        };
        var px = new float[count]; var py = new float[count];
        for (int k = 0; k < count; k++) { var q = spawn(); px[k] = q.X; py[k] = q.Y; }

        float meanSpacing = (float)Math.Sqrt(mass / count);
        int cell = Math.Max(2, (int)Math.Round(meanSpacing));
        int GW = (W + cell - 1) / cell;
        var cellStart = new int[GW * GW + 1]; var order = new int[count];
        var sw = new double[count]; var swx = new double[count]; var swy = new double[count]; var st = new double[count];

        for (int it = 0; it <= iterations; it++)
        {
            // bucket the sites
            Array.Clear(cellStart, 0, cellStart.Length);
            var cellOf = new int[count];
            for (int k = 0; k < count; k++)
            {
                int cx = Math.Min(GW - 1, Math.Max(0, (int)(px[k] / cell))), cy = Math.Min(GW - 1, Math.Max(0, (int)(py[k] / cell)));
                cellOf[k] = cy * GW + cx; cellStart[cellOf[k] + 1]++;
            }
            for (int c = 0; c < GW * GW; c++) cellStart[c + 1] += cellStart[c];
            var fill = (int[])cellStart.Clone();
            for (int k = 0; k < count; k++) order[fill[cellOf[k]]++] = k;

            Array.Clear(sw, 0, count); Array.Clear(swx, 0, count); Array.Clear(swy, 0, count); Array.Clear(st, 0, count);
            foreach (int p in active)
            {
                float x = p % W + 0.5f, y = p / W + 0.5f;
                int gx = (int)(x / cell), gy = (int)(y / cell);
                int best = -1; float bd = float.MaxValue;
                for (int ring = 0; ring < GW; ring++)
                {
                    for (int yy = gy - ring; yy <= gy + ring; yy++)
                    {
                        if (yy < 0 || yy >= GW) continue;
                        bool edgeRow = yy == gy - ring || yy == gy + ring;
                        for (int xx = gx - ring; xx <= gx + ring; xx += (edgeRow ? 1 : Math.Max(1, 2 * ring)))
                        {
                            if (xx < 0 || xx >= GW) continue;
                            int c = yy * GW + xx;
                            for (int j = cellStart[c]; j < cellStart[c + 1]; j++)
                            {
                                int k = order[j]; float dx = px[k] - x, dy = py[k] - y; float d = dx * dx + dy * dy;
                                if (d < bd) { bd = d; best = k; }
                            }
                        }
                    }
                    if (best >= 0 && Math.Sqrt(bd) <= ring * cell) break;
                }
                if (best < 0) continue;
                sw[best] += rho[p]; swx[best] += rho[p] * x; swy[best] += rho[p] * y; st[best] += t[p];
            }
            if (it == iterations) break;
            int respawned = 0;
            for (int k = 0; k < count; k++)
            {
                if (sw[k] > 1e-9) { px[k] = (float)(swx[k] / sw[k]); py[k] = (float)(swy[k] / sw[k]); }
                else { var q = spawn(); px[k] = q.X; py[k] = q.Y; respawned++; }
            }
            if (it % 10 == 0) log.AppendFormat("iteration {0}, respawned {1}\n", it, respawned);
        }

        // ---- render ---------------------------------------------------------
        float scale = (float)outSize / W;
        int drawn = 0;
        using (var bmp = new Bitmap(outSize, outSize, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.Transparent);
            for (int k = 0; k < count; k++)
            {
                float r = (float)Math.Sqrt(st[k] / Math.PI);
                if (r < rMin * 0.5f) continue;
                r = Math.Max(rMin, Math.Min(rMax, r)) * scale;
                g.FillEllipse(Brushes.Black, px[k] * scale - r, py[k] * scale - r, 2 * r, 2 * r);
                drawn++;
            }
            bmp.Save(outPng, ImageFormat.Png);
        }
        log.AppendFormat(Inv, "dots {0} (of {1}), grid {2}px, mean spacing {3:0.0}px\n", drawn, count, cell, meanSpacing);
        return log.ToString();
    }
}
