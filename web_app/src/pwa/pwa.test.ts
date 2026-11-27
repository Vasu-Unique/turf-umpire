import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('PWA Manifest & Configuration', () => {
  const manifestPath = path.resolve(__dirname, '../../public/manifest.json');
  const manifestRaw = fs.readFileSync(manifestPath, 'utf-8');
  const manifest = JSON.parse(manifestRaw);

  it('has correct application name and branding', () => {
    expect(manifest.name).toBe('Turf Umpire');
    expect(manifest.short_name).toBe('Turf Umpire');
    expect(manifest.description).toBe('Smart cricket scoring for turf cricket matches.');
  });

  it('configures standalone display mode without chrome browser interface', () => {
    expect(manifest.display).toBe('standalone');
    expect(manifest.orientation).toBe('portrait');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
  });

  it('uses Forest Green and Off White color palette', () => {
    expect(manifest.theme_color.toUpperCase()).toBe('#153D2D');
    expect(manifest.background_color.toUpperCase()).toBe('#F2F3ED');
  });

  it('defines 192x192 and 512x512 icons including maskable support', () => {
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    const sizes = manifest.icons.map((i: any) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');

    const purposes = manifest.icons.map((i: any) => i.purpose);
    expect(purposes.some((p: string) => p.includes('maskable'))).toBe(true);
    expect(purposes.some((p: string) => p.includes('any'))).toBe(true);
  });

  it('verifies that all icon files referenced in manifest exist on disk', () => {
    for (const icon of manifest.icons) {
      const iconRelative = icon.src.replace(/^\//, '');
      const iconPath = path.resolve(__dirname, '../../public', iconRelative);
      expect(fs.existsSync(iconPath)).toBe(true);
      const stat = fs.statSync(iconPath);
      expect(stat.size).toBeGreaterThan(0);
    }
  });
});

describe('Required PWA Static Icon Assets', () => {
  const requiredIcons = [
    'favicon.ico',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'pwa-192x192.png',
    'pwa-512x512.png',
    'pwa-maskable-512x512.png',
    'maskable-icon-512x512.png',
  ];

  it('all required favicon and PWA icons exist in public/ with non-zero size', () => {
    for (const file of requiredIcons) {
      const filePath = path.resolve(__dirname, '../../public', file);
      expect(fs.existsSync(filePath), `Expected ${file} to exist in public/`).toBe(true);
      const stat = fs.statSync(filePath);
      expect(stat.size).toBeGreaterThan(0);
    }
  });
});

describe('Vite PWA Plugin & HTML Configuration', () => {
  it('vite.config.ts configures VitePWA with autoUpdate and SPA navigation fallback', () => {
    const configPath = path.resolve(__dirname, '../../vite.config.ts');
    const content = fs.readFileSync(configPath, 'utf-8');
    expect(content).toContain('VitePWA');
    expect(content).toContain("registerType: 'autoUpdate'");
    expect(content).toContain("navigateFallback: '/index.html'");
    expect(content).toContain('#153D2D');
    expect(content).toContain('#F2F3ED');
    expect(content).toContain('/pwa-192x192.png');
    expect(content).toContain('/pwa-512x512.png');
    expect(content).toContain('/maskable-icon-512x512.png');
  });

  it('index.html contains theme-color, manifest link, apple-touch-icon, and viewport-fit=cover', () => {
    const indexPath = path.resolve(__dirname, '../../index.html');
    const content = fs.readFileSync(indexPath, 'utf-8');
    expect(content).toContain('name="theme-color" content="#153D2D"');
    expect(content).toContain('rel="manifest"');
    expect(content).toContain('rel="apple-touch-icon"');
    expect(content).toContain('viewport-fit=cover');
  });

  it('deployment configurations exist for Vercel and Netlify SPA routing', () => {
    const vercelPath = path.resolve(__dirname, '../../vercel.json');
    const netlifyPath = path.resolve(__dirname, '../../public/_redirects');
    const deployDocPath = path.resolve(__dirname, '../../DEPLOY.md');

    expect(fs.existsSync(vercelPath)).toBe(true);
    expect(fs.existsSync(netlifyPath)).toBe(true);
    expect(fs.existsSync(deployDocPath)).toBe(true);

    const vercelContent = fs.readFileSync(vercelPath, 'utf-8');
    expect(vercelContent).toContain('/index.html');

    const netlifyContent = fs.readFileSync(netlifyPath, 'utf-8');
    expect(netlifyContent).toContain('/index.html');
  });
});
