'use strict';

(function () {
  const STORAGE_KEY = 'kidsDiaryEntries';
  const MOOD_QUOTES = {
    开心: '笑眯眯的你，就像天边软软的云朵。',
    兴奋: '今天的快乐像小火箭一样腾空而起！',
    感动: '被温柔包围的时刻，要好好收藏。',
    勇敢: '勇敢迈出一步，小宇宙又升级啦。',
    平静: '像湖面一样宁静，星光也来轻敲门。',
    有点小难过: '抱抱你，所有乌云都会慢慢散开。'
  };

  const defaultEntries = [
    {
      id: 'diary-2024-09-08',
      date: '2024-09-08',
      mood: '兴奋',
      title: '第一次在操场接力赛奔跑',
      tags: ['运动会', '团队合作'],
      content:
        '今天的接力赛好刺激！我负责最后一棒，好朋友们把接力棒递到我手里时，我的心“蹦蹦”跳。虽然跑的时候风好大，可我一直在想“我要努力冲向终点”，结果我们班拿了第二名，我和大家开心地抱在一起。',
      createdAt: '2024-09-08T15:32:00.000Z'
    },
    {
      id: 'diary-2024-09-02',
      date: '2024-09-02',
      mood: '勇敢',
      title: '举手回答老师的问题啦',
      tags: ['课堂', '自信'],
      content:
        '数学课上老师问：“谁来告诉我，三角形有几条边？”我的手自己就举起来了！站在讲台前的时候腿有点抖，不过我还是大声说出了答案。老师表扬我勇敢，回到座位后，心里暖暖的。',
      createdAt: '2024-09-02T10:15:00.000Z'
    },
    {
      id: 'diary-2024-08-25',
      date: '2024-08-25',
      mood: '开心',
      title: '和爸爸一起烘焙蓝莓纸杯蛋糕',
      tags: ['家庭', '美食'],
      content:
        '烤箱里传出来的香味像在说“快来尝我呀”。我负责把蓝莓摆在蛋糕上，还帮忙搅拌面糊。虽然有几个蛋糕鼓包了，但咬下去是满满的甜。我们一起把它们装进小盒子里，准备送给邻居。',
      createdAt: '2024-08-25T08:05:00.000Z'
    },
    {
      id: 'diary-2024-08-15',
      date: '2024-08-15',
      mood: '感动',
      title: '收到朋友亲手折的星星瓶',
      tags: ['友情', '礼物'],
      content:
        '好朋友送了我一个装满彩色纸星星的玻璃瓶，还写了一张小纸条说“愿你每一天都闪闪发光”。我把它放在书桌上，每次看到都会觉得心里甜甜的。',
      createdAt: '2024-08-15T12:20:00.000Z'
    }
  ];

  const growthMoments = [
    {
      date: '2024-09-20',
      title: '自主完成第一份阅读感想',
      description: '从封面到正文都自己排版，还加上了喜欢的贴纸，老师夸赞想法很独特。'
    },
    {
      date: '2024-07-18',
      title: '第一次没有辅助轮也能骑自行车',
      description: '在小公园练了一个下午，摔倒也不哭，终于骑出漂亮的大圈圈。'
    },
    {
      date: '2024-06-01',
      title: '六一儿童节舞台剧小主角',
      description: '在全校面前演出《森林音乐会》，台词一遍没忘，还带动全场拍手。'
    },
    {
      date: '2024-03-05',
      title: '第一次独立系好鞋带',
      description: '练习了整整一个星期，今天终于用双兔耳朵把鞋带系得整整齐齐。'
    }
  ];

  const diaryGrid = document.querySelector('[data-diaries]');
  const emptyMessage = document.querySelector('[data-empty-message]');
  const searchInput = document.querySelector('[data-search]');
  const filterSelect = document.querySelector('[data-filter]');
  const statTotal = document.querySelector('[data-stat-total]');
  const statHappy = document.querySelector('[data-stat-happy]');
  const statStreak = document.querySelector('[data-stat-streak]');
  const todayMoodEl = document.querySelector('[data-today-mood]');
  const todayQuoteEl = document.querySelector('[data-today-quote]');
  const timelineContainer = document.querySelector('[data-timeline]');

  const modal = document.querySelector('[data-modal]');
  const form = modal ? modal.querySelector('[data-form]') : null;
  const openModalButtons = document.querySelectorAll('[data-open-modal]');
  const closeModalButtons = modal ? modal.querySelectorAll('[data-close-modal]') : [];

  let diaryEntries = [];
  let lastFocusedElement = null;

  function safeParse(json, fallback) {
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (error) {
      console.warn('读取本地日记数据失败，使用默认示例。', error);
      return fallback;
    }
  }

  function loadEntries() {
    if (!window.localStorage) {
      return [...defaultEntries];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultEntries));
      return [...defaultEntries];
    }
    const parsed = safeParse(stored, defaultEntries);
    return parsed.map((entry, index) => ({
      id: entry.id || `diary-${index}-${entry.date}`,
      date: entry.date,
      mood: entry.mood,
      title: entry.title,
      tags: Array.isArray(entry.tags)
        ? entry.tags
        : typeof entry.tags === 'string'
        ? entry.tags
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      content: entry.content,
      createdAt: entry.createdAt || new Date(entry.date || Date.now()).toISOString()
    }));
  }

  function saveEntries(entries) {
    if (!window.localStorage) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function sortEntries(entries) {
    return [...entries].sort((a, b) => {
      const diff = new Date(b.date) - new Date(a.date);
      if (diff !== 0) return diff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function formatDateParts(dateString) {
    if (!dateString) {
      return { day: '--', month: '月' };
    }
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) {
      return { day: '--', month: '月' };
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = `${date.getMonth() + 1}月`;
    return { day, month };
  }

  function createDiaryCard(entry) {
    const article = document.createElement('article');
    article.className = 'diary-card';
    article.dataset.entryId = entry.id;

    const header = document.createElement('div');
    header.className = 'diary-card__header';

    const dateBlock = document.createElement('div');
    dateBlock.className = 'diary-date';
    const { day, month } = formatDateParts(entry.date);
    const dayEl = document.createElement('span');
    dayEl.textContent = day;
    const monthEl = document.createElement('span');
    monthEl.textContent = month;
    dateBlock.append(dayEl, monthEl);

    const moodTag = document.createElement('span');
    moodTag.className = 'mood-tag';
    moodTag.textContent = entry.mood || '心情';

    header.append(dateBlock, moodTag);

    const title = document.createElement('h3');
    title.className = 'diary-title';
    title.textContent = entry.title || '未命名日记';

    const content = document.createElement('p');
    content.className = 'diary-content';
    content.textContent = entry.content || '';

    article.append(header, title, content);

    if (entry.tags && entry.tags.length) {
      const tagsWrapper = document.createElement('div');
      tagsWrapper.className = 'diary-tags';
      entry.tags.forEach((tag) => {
        const tagEl = document.createElement('span');
        tagEl.className = 'diary-tag';
        tagEl.textContent = `#${tag}`;
        tagsWrapper.appendChild(tagEl);
      });
      article.appendChild(tagsWrapper);
    }

    return article;
  }

  function renderEntries(entries, highlightId) {
    if (!diaryGrid) return;
    diaryGrid.innerHTML = '';
    entries.forEach((entry) => {
      const card = createDiaryCard(entry);
      if (highlightId && highlightId === entry.id) {
        card.classList.add('diary-card--highlight');
        setTimeout(() => {
          card.classList.remove('diary-card--highlight');
        }, 1600);
      }
      diaryGrid.appendChild(card);
    });

    if (emptyMessage) {
      emptyMessage.hidden = entries.length > 0;
    }
  }

  function updateStats(entries) {
    if (!entries.length) {
      if (statTotal) statTotal.textContent = '0';
      if (statHappy) statHappy.textContent = '0';
      if (statStreak) statStreak.textContent = '0';
      return;
    }
    if (statTotal) {
      statTotal.textContent = entries.length.toString();
    }
    if (statHappy) {
      const happyCount = entries.filter((entry) => entry.mood === '开心').length;
      statHappy.textContent = happyCount.toString();
    }
    if (statStreak) {
      statStreak.textContent = calculateLongestStreak(entries).toString();
    }
  }

  function calculateLongestStreak(entries) {
    const uniqueDates = Array.from(new Set(entries.map((entry) => entry.date))).filter(Boolean);
    if (!uniqueDates.length) return 0;
    const sortedDates = uniqueDates.sort();
    let longest = 1;
    let current = 1;
    for (let i = 1; i < sortedDates.length; i += 1) {
      const prev = new Date(`${sortedDates[i - 1]}T00:00:00`);
      const curr = new Date(`${sortedDates[i]}T00:00:00`);
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        current += 1;
        longest = Math.max(longest, current);
      } else if (diffDays > 1) {
        current = 1;
      }
    }
    return longest;
  }

  function updateMoodBanner(entries) {
    if (!todayMoodEl || !todayQuoteEl) return;
    if (!entries.length) {
      todayMoodEl.textContent = '开心';
      todayQuoteEl.textContent = '今天也是闪闪发光的一天，让笑容在日记里绽放。';
      return;
    }
    const sorted = sortEntries(entries);
    const latest = sorted[0];
    todayMoodEl.textContent = latest.mood || '心情';
    todayQuoteEl.textContent = MOOD_QUOTES[latest.mood] || '继续把小小心愿写进成长故事里。';
  }

  function renderTimeline(items) {
    if (!timelineContainer) return;
    timelineContainer.innerHTML = '';
    items
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .forEach((item) => {
        const block = document.createElement('article');
        block.className = 'timeline-item';

        const dateEl = document.createElement('p');
        dateEl.className = 'timeline-item__date';
        dateEl.textContent = formatTimelineDate(item.date);

        const titleEl = document.createElement('h3');
        titleEl.className = 'timeline-item__title';
        titleEl.textContent = item.title;

        const descEl = document.createElement('p');
        descEl.className = 'timeline-item__desc';
        descEl.textContent = item.description;

        block.append(dateEl, titleEl, descEl);
        timelineContainer.appendChild(block);
      });
  }

  function formatTimelineDate(dateString) {
    if (!dateString) return '时间待定';
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}年${month}月${day}日`;
  }

  function applyFilters(options = {}) {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const mood = filterSelect ? filterSelect.value : 'all';

    const filtered = sortEntries(
      diaryEntries.filter((entry) => {
        const matchesMood = mood === 'all' || entry.mood === mood;
        const haystack = `${entry.title || ''} ${entry.content || ''} ${(entry.tags || []).join(' ')}`.toLowerCase();
        const matchesKeyword = !keyword || haystack.includes(keyword);
        return matchesMood && matchesKeyword;
      })
    );

    renderEntries(filtered, options.highlightId);
  }

  function openModal() {
    if (!modal) return;
    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (form) {
      form.reset();
      const today = new Date().toISOString().split('T')[0];
      const dateField = form.elements.date;
      if (dateField && !dateField.value) {
        dateField.value = today;
      }
      queueMicrotask(() => {
        const titleField = form.elements.title;
        if (titleField && typeof titleField.focus === 'function') {
          titleField.focus();
        }
      });
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!form) return;
    const formData = new FormData(form);
    const date = formData.get('date');
    const mood = formData.get('mood');
    const title = (formData.get('title') || '').toString().trim();
    const tags = (formData.get('tags') || '')
      .toString()
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    const content = (formData.get('content') || '').toString().trim();

    if (!date || !mood || !title || !content) {
      return;
    }

    const newEntry = {
      id: `diary-${Date.now()}`,
      date,
      mood,
      title,
      tags,
      content,
      createdAt: new Date().toISOString()
    };

    diaryEntries.push(newEntry);
    saveEntries(diaryEntries);
    updateStats(diaryEntries);
    updateMoodBanner(diaryEntries);

    if (searchInput) {
      searchInput.value = '';
    }
    if (filterSelect) {
      filterSelect.value = 'all';
    }

    closeModal();
    applyFilters({ highlightId: newEntry.id });
  }

  function handleKeydown(event) {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  }

  function init() {
    diaryEntries = loadEntries();
    renderTimeline(growthMoments);
    updateStats(diaryEntries);
    updateMoodBanner(diaryEntries);
    applyFilters();

    if (searchInput) {
      searchInput.addEventListener('input', () => applyFilters());
    }
    if (filterSelect) {
      filterSelect.addEventListener('change', () => applyFilters());
    }

    openModalButtons.forEach((button) => button.addEventListener('click', openModal));
    closeModalButtons.forEach((button) => button.addEventListener('click', closeModal));

    if (form) {
      form.addEventListener('submit', handleFormSubmit);
    }

    document.addEventListener('keydown', handleKeydown);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
