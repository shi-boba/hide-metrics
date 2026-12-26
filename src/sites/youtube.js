// YouTube (www.youtube.com): everyone's videos, not just your own.
//
// Everything youtube.com-specific lives here. Selectors use page structure,
// never visible text, so they work in every language. YouTube renames its
// CSS classes now and then; class-name matches use [class*="…"] on the
// stable part. To find what broke: open the page, pick the extension in the
// DevTools console's context menu, run HM.report(HM.current.site).
//
// Observed 2026-11: video cards show views as a play icon + number
// ("LeadingIcon" + text) in yt-content-metadata-view-model; search results
// still use the older #metadata-line.
(function (HM) {
  const md = 'yt-content-metadata-view-model';
  // Channel and playlist headers: keep the first item (@handle / owner), drop
  // the rest ("N subscribers • N videos", "Playlist • N videos • N views").
  const headerCounts = [
    `yt-page-header-view-model ${md} [class*="MetadataRow"]:not(:first-child)`,
    `yt-page-header-view-model ${md} [class*="MetadataRow"]:first-child > :not(:first-child)`,
    `yt-page-header-view-model ${md} > [class*="Delimiter"]`,
  ];
  // Account switcher (avatar → Switch account): name, @handle, subscribers.
  const accountSubs = 'ytd-account-item-renderer tp-yt-paper-item-body > yt-formatted-string:nth-of-type(3)';
  // Collaborators dialog (videos made by several channels: click the names
  // under the title). Each row's second line is "@handle • N subscribers" as
  // one bare string, so the whole line goes; the channel name stays.
  const collaboratorSubs = 'yt-dialog-view-model yt-list-item-view-model:has(avatar-view-model) [class*="ListItemViewModelSubtitle"]';
  // Channel "About" dialog (…more in the header), rebuilt 2026-12. Its rows are
  // bare <tr>s with unnamed SVG icons that load after the text. The last three
  // are always subscribers, videos, views, so position hides them before they
  // show; the icon's shape covers a channel where one of the rows is missing,
  // and keeps the Joined and country rows (round icons) from being taken then.
  const aboutRow = 'ytw-about-channel-renderer tr';
  const notRoundIcon = ':not(:has(path[d^="M12 1C5.925 1 1 5.925"]))';
  const aboutViews = `${aboutRow}:is(:last-child${notRoundIcon}, :has(path[d^="M1.283 18.719a1 1 0 001.415"]))`;
  const aboutSubs = `${aboutRow}:is(:nth-last-child(3)${notRoundIcon}, :has(path[d^="M19.4.2a1 1 0 00-.2 1.4"]))`;

  HM.registerSite({
    id: 'youtube',
    hosts: ['www.youtube.com'],
    statsWord: 'Analytics',
    homeUrl: 'https://www.youtube.com/',
    backLabel: 'Back to YouTube',
    isStatsPage: (url) => /^\/analytics(\/|$)/.test(url.pathname),
    selectors: {
      statsPages: [
        // "Analytics" button on your own videos (links into Studio).
        'ytd-button-renderer:has(a[href*="/analytics"])',
        'a[href*="studio.youtube.com"][href*="/analytics"]',
      ],
      views: [
        // Video cards: play icon + count, and the dot next to it.
        `${md} [class*="LeadingIcon"]`,
        `${md} [class*="LeadingIcon"] + [class*="MetadataText"]`,
        `${md} [class*="Delimiter"]:has(+ [class*="LeadingIcon"])`,
        `${md} [class*="LeadingIcon"]:first-child + [class*="MetadataText"] + [class*="Delimiter"]`,
        // Live cards: "N watching" is a plain line; hide that whole line.
        `yt-lockup-view-model:has([class*="BadgeShapeThumbnailLive"]) ${md} [class*="MetadataRow"]:last-child`,
        // Older cards (search results): views come first, then the date.
        '#metadata-line > span.inline-metadata-item:first-of-type',
        // Shorts cards.
        'ytm-shorts-lockup-view-model [class*="MetadataSubhead"]',
        // Watch page: "N views" line (collapsed and expanded) and its tooltip.
        'ytd-watch-info-text #view-count',
        'ytd-watch-info-text #info > span:first-child',
        'ytd-watch-info-text tp-yt-paper-tooltip',
        'ytd-video-view-count-renderer',
        'yt-list-item-view-count-view-model',
        'view-count-factoid-renderer',
        // End screen.
        '.ytp-videowall-still-info-author',
        '.ytp-modern-videowall-still-view-count-and-date-info',
        // Channel "About" dialog (…more): the total views row, new and older.
        aboutViews,
        'ytd-about-channel-renderer tr:has(yt-icon[icon="trending_up"])',
        ...headerCounts,
      ],
      subscribers: [
        '#owner-sub-count',
        'ytd-video-description-infocards-section-renderer #subtitle',
        ...headerCounts,
        aboutSubs,
        'ytd-about-channel-renderer tr:has(yt-icon[icon="person_radar"])',
        accountSubs,
        collaboratorSubs,
        'ytd-c4-tabbed-header-renderer #subscriber-count',
        // Channel cards in search: handle and count share one line.
        'ytd-channel-renderer #metadata',
        // Featured channels shelf on a channel's Home tab: the name stays.
        'ytd-grid-channel-renderer #thumbnail-attribution',
      ],
      likes: [
        'like-button-view-model [class*="ButtonTextContent"]',
        'like-button-view-model [class*="button-text-content"]',
        'like-button-view-model [class*="WithLabelLabel"]',
        'like-button-view-model [class*="with-label__label"]',
        // On your own videos the like button is still the older toggle button.
        'ytd-watch-metadata #top-level-buttons-computed > ytd-toggle-button-renderer [class*="ButtonTextContent"]',
        'ytd-watch-metadata #top-level-buttons-computed > ytd-toggle-button-renderer [class*="button-text-content"]',
        '#vote-count-middle',
        'yt-list-item-like-count-view-model',
      ],
      comments: [
        'ytd-comments#comments',
        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-comments-section"]',
        'ytd-comments-entry-point-header-renderer',
        '#comments-button [class*="WithLabelLabel"]',
        '#comments-button [class*="with-label__label"]',
        // Shorts player: the button right after like/dislike is comments.
        'reel-action-bar-view-model > like-button-view-model + button-view-model [class*="WithLabelLabel"]',
        'ytd-backstage-post-renderer #reply-button-end',
      ],
      aiFeatures: [
        // "Ask" about a video (conversational AI panel).
        'ytd-engagement-panel-section-list-renderer[target-id="PAyouchat"]',
        'you-chat-item-view-model',
      ],
    },
  });
})(globalThis.HM = globalThis.HM || {});
