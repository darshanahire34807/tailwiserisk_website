// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';

/** @param {string} file */
const f = (file) => `./src/assets/fonts/${file}.woff2`;

export default defineConfig({
  site: 'https://tailwiserisk.com',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    preact(),
    sitemap({ filter: (page) => !page.includes('/404') }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { output: 'html' }]],
    }),
    syntaxHighlight: false,
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Source Serif 4',
      cssVariable: '--ff-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { src: [f('source-serif-4-latin-400-normal')], weight: 400, style: 'normal' },
          { src: [f('source-serif-4-latin-400-italic')], weight: 400, style: 'italic' },
          { src: [f('source-serif-4-latin-600-normal')], weight: 600, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Sans',
      cssVariable: '--ff-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: [f('ibm-plex-sans-latin-400-normal')], weight: 400, style: 'normal' },
          { src: [f('ibm-plex-sans-latin-400-italic')], weight: 400, style: 'italic' },
          { src: [f('ibm-plex-sans-latin-500-normal')], weight: 500, style: 'normal' },
          { src: [f('ibm-plex-sans-latin-600-normal')], weight: 600, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Mono',
      cssVariable: '--ff-mono',
      fallbacks: ['Courier New', 'monospace'],
      options: {
        variants: [
          { src: [f('ibm-plex-mono-latin-400-normal')], weight: 400, style: 'normal' },
          { src: [f('ibm-plex-mono-latin-500-normal')], weight: 500, style: 'normal' },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
