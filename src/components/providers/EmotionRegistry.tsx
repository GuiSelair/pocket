'use client';

import { useState, type ReactNode } from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';

interface EmotionRegistryProps {
  children: ReactNode;
}

interface InsertedStyle {
  name: string;
  isGlobal: boolean;
}

function createRegistry() {
  const cache = createCache({ key: 'css' });
  cache.compat = true;

  const insert = cache.insert.bind(cache);
  let pending: InsertedStyle[] = [];

  cache.insert = (...args) => {
    const [selector, serialized] = args;

    if (cache.inserted[serialized.name] === undefined) {
      pending.push({
        name: serialized.name,
        isGlobal: selector === '',
      });
    }

    return insert(...args);
  };

  function flush() {
    const flushed = pending;
    pending = [];
    return flushed;
  }

  return { cache, flush };
}

export function EmotionRegistry({ children }: EmotionRegistryProps) {
  const [{ cache, flush }] = useState(createRegistry);

  useServerInsertedHTML(() => {
    const inserted = flush();
    if (inserted.length === 0) return null;

    const globals: { name: string; css: string }[] = [];
    let scopedCss = '';
    let scopedNames = '';

    for (const { name, isGlobal } of inserted) {
      const css = cache.inserted[name];
      if (typeof css !== 'string') continue;

      if (isGlobal) {
        globals.push({ name, css });
        continue;
      }

      scopedCss += css;
      scopedNames += ` ${name}`;
    }

    return (
      <>
        {globals.map(({ name, css }) => (
          <style
            key={name}
            data-emotion={`${cache.key}-global ${name}`}
            dangerouslySetInnerHTML={{ __html: css }}
          />
        ))}
        {scopedCss ? (
          <style
            data-emotion={`${cache.key}${scopedNames}`}
            dangerouslySetInnerHTML={{ __html: scopedCss }}
          />
        ) : null}
      </>
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
