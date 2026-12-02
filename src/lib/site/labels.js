import { writable } from 'svelte/store';

const dictionaries = {
  'zh-Hans': {
    search: '搜索',
    clearSearch: '清除搜索',
    searching: '正在搜索',
    searchUnavailable: '搜索暂时不可用',
    noResults: '无结果',
    contents: '本页章节',
    articleNavigation: '文章导航',
    previousArticle: '上一篇',
    nextArticle: '下一篇',
    readingCount: (count) => count + ' 字',
    readingTime: (minutes) => '约 ' + minutes + ' 分钟',
    backToTop: '返回顶部',
    backHome: '返回首页',
    skip: '跳到内容',
    navigation: '主导航',
    notFound: '这个地址没有对应的页面。',
    emptyBlog: '暂无文章。',
    other: '其他'
  },
  'zh-Hant': {
    search: '搜尋',
    clearSearch: '清除搜尋',
    searching: '正在搜尋',
    searchUnavailable: '搜尋暫時無法使用',
    noResults: '無結果',
    contents: '本頁章節',
    articleNavigation: '文章導覽',
    previousArticle: '上一篇',
    nextArticle: '下一篇',
    readingCount: (count) => count + ' 字',
    readingTime: (minutes) => '約 ' + minutes + ' 分鐘',
    backToTop: '返回頂部',
    backHome: '返回首頁',
    skip: '跳到內容',
    navigation: '主導覽',
    notFound: '這個位址沒有對應的頁面。',
    emptyBlog: '暫無文章。',
    other: '其他'
  },
  en: {
    search: 'Search',
    clearSearch: 'Clear search',
    searching: 'Searching',
    searchUnavailable: 'Search is temporarily unavailable',
    noResults: 'No results',
    contents: 'On this page',
    articleNavigation: 'Article navigation',
    previousArticle: 'Previous article',
    nextArticle: 'Next article',
    readingCount: (count) => count + (count === '1' ? ' word' : ' words'),
    readingTime: (minutes) => `~${minutes} min read`,
    backToTop: 'Back to top',
    backHome: 'Back to home',
    skip: 'Skip to content',
    navigation: 'Main navigation',
    notFound: 'There is no page at this address.',
    emptyBlog: 'No posts yet.',
    other: 'Other'
  },
  ja: {
    search: '検索',
    clearSearch: '検索をクリア',
    searching: '検索中',
    searchUnavailable: '検索を利用できません',
    noResults: '結果なし',
    contents: 'このページの目次',
    articleNavigation: '記事ナビゲーション',
    previousArticle: '前の記事',
    nextArticle: '次の記事',
    readingCount: (count) => count + ' 字',
    readingTime: (minutes) => '約 ' + minutes + ' 分',
    backToTop: 'トップに戻る',
    backHome: 'ホームに戻る',
    skip: '本文へ移動',
    navigation: 'メインナビゲーション',
    notFound: 'このアドレスにページはありません。',
    emptyBlog: '記事がありません。',
    other: 'その他'
  }
};

const current = writable(dictionaries['zh-Hans']);
export const labels = { subscribe: current.subscribe };

export function initLanguage() {
  const cookie = document.cookie.match(/(?:^|;\s*)lang=([^;]*)/)?.[1];
  let language = cookie;
  try {
    language = localStorage.getItem('lang') || cookie;
  } catch {
    // Use the browser language when preferences are unavailable.
  }
  const preference = (language || navigator.language).toLowerCase().replaceAll('_', '-');
  const locale = /^zh-(hant|tw|hk|mo)\b/.test(preference)
    ? 'zh-Hant'
    : ['en', 'ja'].includes(preference.split('-')[0])
      ? preference.split('-')[0]
      : 'zh-Hans';
  current.set(dictionaries[locale]);
  document.documentElement.lang = locale;
}
