// YouTube Studio (studio.youtube.com).
//
// Everything Studio-specific lives here. Selectors use page structure (tag
// names, ids, classes, link targets, icon names), never visible text, so they
// work in every Studio language. When Studio changes and something shows
// again: open the page, pick the extension in the DevTools console's context
// menu, run HM.report(HM.current.site), and fix the lines that match 0.
//
// Observed 2026-11: the dashboard still uses the older ytcd-* cards; the new
// Insights pages carry no metric types in their markup, so they are blocked
// as whole pages instead (isStatsPage).
(function (HM) {
  // A dashboard/video-list metric: <div class="metric"><yt-icon icon="…">N
  const metric = (icon) => `.video-metrics > .metric:has(> yt-icon[icon$="${icon}"])`;
  // The like count is the metric with neither the views nor the comments icon.
  const likeMetric = '.video-metrics > .metric:not(:has(> yt-icon[icon$=":bar_chart"], > yt-icon[icon$=":comment"]))';
  // The "Summary" block of the Channel analytics card mixes views, watch time
  // and revenue rows with nothing but the label to tell them apart, so it goes
  // whenever Views or Revenue is on.
  const summary = [
    'ytcd-channel-facts-item .section-title:has(+ .apply-item-padding > #metrics-table)',
    'ytcd-channel-facts-item .apply-item-padding:has(> #metrics-table)',
  ];
  // Latest post: likes and comments as two unlabeled rows.
  const postStats = 'ytcd-post-stats-item';
  // Community → Mentions: the video card's one line is "channel • N views •
  // age" as bare text, so the whole line goes with Views. The header above
  // already names who mentioned you and when.
  const mentionViews = 'ytcp-mention-entry #context-metadata';
  const mentionSubscribers = 'ytcp-mention-entry #subscriber-count';
  // Content page, newer layout (seen 2026-12 on a new channel): shelves of
  // Videos, Shorts and Playlists made of YouTube's lockup cards. A card's
  // stats row is [bar-chart icon] N [speech-bubble icon] N; playlists show
  // [bar-chart icon] N • Playlist. The icons are unnamed SVGs, so they are
  // told apart by position (views first) and by shape, in case either changes.
  // "View all" opens the older table, covered by the .tablecell-* lines.
  const cardIcon = 'yt-lockup-view-model yt-content-metadata-view-model [class*="LeadingIcon"]';
  const cardViews = `${cardIcon}:is(:first-child, :has(path[d^="M1.5 1a.5.5 0 01.5.5V10h8.5"]))`;
  const cardComments = `${cardIcon}:is(:not(:first-child), :has(path[d^="M9.5 1a2 2 0 012 2v5a2 2 0 01-2 2H7.1"]))`;
  const isStatsPage = (url) => /\/(analytics|explore)(\/|$)/.test(url.pathname);

  HM.registerSite({
    id: 'youtubeStudio',
    hosts: ['studio.youtube.com'],
    statsWord: 'Insights',
    homeUrl: 'https://studio.youtube.com/',
    backLabel: 'Back to Studio',
    // Insights (channel and per video, incl. Advanced mode) and the
    // realtime / live-count pages.
    isStatsPage,
    // With Stats pages off, the realtime and live-count pages still follow
    // Views and Subscribers: the URL says which one they are.
    pageSwitch(url) {
      if (!/\/explore(\/|$)/.test(url.pathname)) return null;
      const type = url.searchParams.get('explore_type');
      return type === 'SUBSCRIBERS' ? 'subscribers' : type === 'LATEST_ACTIVITY' ? 'views' : null;
    },
    // With Stats pages off, Insights cards follow the other switches by their
    // title. The new Insights pages have no other marker of what a number is,
    // so this reads the English titles (the author's choice): in other Studio
    // languages nothing matches and Insights shows as is.
    labels: {
      where: isStatsPage,
      card: 'yt-card-view-model',
      title: '[class*="ShelfHeaderLayoutTitle"]',
      words: {
        views: [/\bviews?\b/i, /watch time/i, /watched/i, /video performance/i, /top content/i, /viewers/i,
          /audience/i, /watch behavio/i, /demographics/i, /geographies/i, /impressions/i, /click-through/i,
          /view duration/i, /traffic/i, /realtime/i, /^top (videos|shorts|posts|live)/i],
        subscribers: [/subscri/i],
        revenue: [/revenue/i, /earning/i, /make money/i, /\bad type/i, /\b[rc]pm\b/i, /memberships?/i,
          /super (chat|thanks|stickers)/i, /shopping/i, /transactions/i],
        likes: [/\blikes?\b/i],
        comments: [/\bcomments?\b/i],
      },
    },
    selectors: {
      statsPages: [
        'ytcp-navigation-drawer li:has(a[href*="/analytics"])',
        'ytcp-ve:has(> a[href*="/analytics"])',
        'ytcp-ve:has(> a[href*="/explore?"])',
        'a[href*="/analytics"]',
        'a[href*="/explore?"]',
      ],
      views: [
        metric(':bar_chart'),
        'ytcd-entity-snapshot-item #collapsable-button',
        'ytcd-entity-snapshot-item tp-yt-iron-collapse',
        ...summary,
        'ytcd-channel-facts-item .section-title:has(+ .top-videos)',
        'ytcd-channel-facts-item .top-videos',
        '.tablecell-views',
        mentionViews,
        cardViews,
        `${cardViews} + [class*="MetadataText"]`,
        `${cardViews} + [class*="MetadataText"] + [class*="Delimiter"]`,
      ],
      subscribers: [
        'ytcd-channel-facts-item .apply-item-padding:has(> .subscribers-title)',
        'ytcp-ve:has(> a[href*="explore_type=SUBSCRIBERS"])',
        'ytcd-card:has(ytcd-recent-activity-subscribers)',
        // Account switcher (avatar → Switch account): name, @handle, subscribers.
        'ytd-account-item-renderer tp-yt-paper-item-body > yt-formatted-string:nth-of-type(3)',
        mentionSubscribers,
        '.tablecell-subscribers', // Content detection → Copyright → Matches
      ],
      revenue: [
        ...summary,
        '.tablecell-revenue',
      ],
      likes: [
        likeMetric,
        postStats,
        'ytcp-comment-action-buttons #vote-count',
        '.tablecell-likes',
        '.tablecell-votes', // Posts tab
      ],
      comments: [
        metric(':comment'),
        postStats,
        'ytcd-card:has(ytcd-comments-snapshot-item)',
        'ytcd-entity-snapshot-item ytcp-ve:has(#view-comments-button)',
        '.tablecell-comments',
        'ytcp-comments-section',
        cardComments,
        `${cardComments} + [class*="MetadataText"]`,
      ],
      aiFeatures: [
        'ytcp-creator-chat-trigger',
        'ytcp-creator-chat-spark',
        'ytcp-sam-chat',
        'ytcp-creator-chat-entrypoint-button',
        'ytcp-ask-studio-card-view-model',
        'yt-card-view-model:has(ytcp-ask-studio-card-view-model)', // its card frame on Insights
        '.ask-studio-container',
        'ytcp-metadata-suggestions-container',
        'ytcp-comment [id^="comment-smart-replies"]', // AI reply chips + their label
        'ytcp-comments-digest',
        'tp-yt-paper-tab#inspiration-tab', // Content → Ideas
      ],
      promotions: [
        // Dashboard cards from YouTube itself, not about your channel.
        // "Ideas for you" (brand deals, shopping) and "Creator Insider" are the
        // dashboard's carousel cards. Their ids are JS properties, not attributes.
        'ytcd-card:has(ytcd-carousel-card)',
        'ytcd-card:has(ytcd-help-center-issues-item)', // What's new in Studio
      ],
    },
    whenAll: [
      // Channel analytics card: nothing but numbers and links to Insights.
      { switches: ['statsPages', 'views', 'subscribers'], selectors: ['ytcd-card:has(ytcd-channel-facts-item)'] },
    ],
  });
})(globalThis.HM = globalThis.HM || {});
