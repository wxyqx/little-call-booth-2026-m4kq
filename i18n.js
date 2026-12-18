/* ==========================================================================
   Babyy Koo · The Never-Ending Call — bilingual copy
   English lives in index.html (the source of truth for the initial paint).
   This file adds the Chinese version, shared dynamic strings and aria labels.
   ========================================================================== */

window.BABYY_I18N = {
  meta: {
    en: {
      title: "Babyy Koo · The Never-Ending Call",
      description: "It started with \"babyee, I'm here\" on April 22, 2026. 74,483 messages and 1,652 \"I love you\"s later, this call still never wants to hang up.",
      ogTitle: "Babyy Koo · The Never-Ending Call",
      ogDescription: "238 days, 74,483 messages, and still not ready to hang up."
    },
    zh: {
      title: "Babyy Koo · 不挂断电话亭",
      description: "一切从 2026 年 4 月 22 日那句“babyee, I'm here”开始。74,483 条消息、1,652 次“我爱你”之后，这通电话依然舍不得挂断。",
      ogTitle: "Babyy Koo · 不挂断电话亭",
      ogDescription: "238 天、74,483 条消息，还是舍不得挂断。"
    }
  },

  attrs: {
    en: {
      brand: "Babyy Koo — The Never-Ending Call, back to top",
      nav: "Main navigation",
      dialer: "Five little call channels",
      chart: "Messages by hour of day",
      receipt: "Babyy Koo love call receipt",
      ticket: "Babyy Airlines boarding pass for our 2027 love flight",
      warmingChart: "Line chart showing \"I love you\"s per 1,000 messages rising from 1.2 in April to 42.3 in September while daily messages fall from 923.6 to 123.7"
    },
    zh: {
      brand: "Babyy Koo 不挂断电话亭，回到顶部",
      nav: "主导航",
      dialer: "五段通话留言",
      chart: "24 小时消息数量分布",
      receipt: "Babyy Koo 通话账单",
      ticket: "Babyy 航空 2027 年恋爱航班登机牌",
      warmingChart: "从 4 月到 9 月，每 1,000 条消息里的“我爱你”从 1.2 次升到 42.3 次，而日均消息从 923.6 条降到 123.7 条的折线与柱状图"
    }
  },

  runtime: {
    en: {
      sound: {
        labelOn: "Sound Off",
        labelOff: "Sound On",
        ariaOn: "Pause the birthday lullaby",
        ariaOff: "Play the birthday lullaby",
        unavailable: "Sound unavailable"
      },
      lang: {
        switchAria: "Switch language to Chinese",
        switchTitle: "Switch to Chinese"
      },
      channels: [
        { screenTitle: "01 · Feeding Time", screenHint: "Did you eat yet?" },
        { screenTitle: "02 · Missing You", screenHint: "It's barely been a minute." },
        { screenTitle: "03 · Stay on Call", screenHint: "Don't hang up, okay?" },
        { screenTitle: "04 · Making Up", screenHint: "The rain stopped. I'm here." },
        { screenTitle: "05 · Next Year", screenHint: "Someday is on the calendar." }
      ],
      chart: {
        defaultReadout: "Peak hour: 23:00 · 8,227 messages",
        readoutUnit: "messages",
        barUnit: "messages",
        suffixPeak: " · can't say goodnight",
        suffixZero: " · probably asleep",
        suffixMorning: " · first thing after waking up",
        suffixLunch: " · even lunch break is for talking"
      },
      stamp: {
        btn: "Stamp our promise",
        btnDone: "Stamped · See you next year",
        helperIdle: "Tap to stamp our promise.",
        helperDone: "Sealed. Screenshot your ticket and bring it when we meet next year.",
        status: "Promise sealed. See you in 2027."
      },
      hangup: {
        btn: "Try hanging up",
        deniedBtn: "Hang-up failed ♡",
        initial: "System note: this phone has no hang-up button.",
        replies: [
          "Hang-up failed: this call is set to \"never hang up.\"",
          "Still can't hang up. Want to talk a little longer?",
          "Nice try — the person on the other end doesn't want you to go.",
          "The system may have replaced the hang-up button with \"five more minutes.\""
        ]
      },
      birthday: {
        btn: "Make a wish",
        btnDone: "Wish made ♡",
        aria: "Blow out the candles and make a wish",
        ariaDone: "Wish made. Write it down for Yu Quan."
      },
      wish: {
        placeholder: "I wish...",
        share: "Share my wish",
        copyLink: "Copy wish link",
        copiedLink: "Link copied. Paste it into your chat with Yu Quan.",
        copiedText: "Wish copied as text. Paste it into your chat with him.",
        shared: "Shared. Now it's his turn to smile.",
        copyFailed: "I couldn't copy automatically. Select the link above and copy it by hand.",
        empty: "Write a little wish first.",
        shareTitle: "A birthday wish for Yu Quan",
        shareText: "I sealed a birthday wish just for you. Open it here:",
        textPrefix: "My birthday wish for Yu Quan:\n\n",
        textSuffix: "\n\n— Babyy · Dec 19, 2026",
        arrival: {
          close: "Close the wish",
          copied: "Wish copied. Keep it somewhere safe ♡",
          copyFailed: "I couldn't copy automatically. Select the wish text and copy it by hand."
        }
      },
      warming: {
        defaultReadout: "September is our warmest month: 42.3 \"I love you\"s per 1,000 messages.",
        months: ["April", "May", "June", "July", "August", "September", "October", "November", "December"],
        shortMonths: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        perDay: [923.6, 542.2, 396.8, 436.3, 237.9, 123.7, 227.4, 129.8, 126.8],
        loveRate: [1.2, 15.3, 20.6, 29.4, 36.7, 42.3, 23.0, 23.4, 32.1],
        partial: [0, 8],
        monthReadout(index) {
          const suffix = this.partial.includes(index) ? " (partial month)" : "";
          return `${this.months[index]}${suffix} · ${this.loveRate[index]} "I love you"s per 1,000 messages · ${this.perDay[index]} messages a day`;
        }
      }
    },

    zh: {
      sound: {
        labelOn: "关闭声音",
        labelOff: "开启声音",
        ariaOn: "暂停生日摇篮曲",
        ariaOff: "播放生日摇篮曲",
        unavailable: "声音不可用"
      },
      lang: {
        switchAria: "切换到英文",
        switchTitle: "Switch to English"
      },
      channels: [
        { screenTitle: "01 · 投喂频道", screenHint: "今天吃了吗？" },
        { screenTitle: "02 · 想你频道", screenHint: "才刚分开，就又想你了。" },
        { screenTitle: "03 · 连麦频道", screenHint: "别挂，好不好？" },
        { screenTitle: "04 · 和好频道", screenHint: "雨停了，我还在你这边。" },
        { screenTitle: "05 · 明年见频道", screenHint: "把‘以后’排进日程里。" }
      ],
      chart: {
        defaultReadout: "最高峰：23:00 · 8,227 条",
        readoutUnit: "条消息",
        barUnit: "条消息",
        suffixPeak: " · 舍不得说晚安",
        suffixZero: " · 这个点，大概睡着了",
        suffixMorning: " · 醒来第一件事",
        suffixLunch: " · 午饭时间也要聊两句"
      },
      stamp: {
        btn: "盖下约定章",
        btnDone: "已盖章 · 明年见",
        helperIdle: "点一下，盖上属于我们的约定章。",
        helperDone: "盖好了。把这张票截图收好，明年见面时带上。",
        status: "约定已盖章。2027 年，见面。"
      },
      hangup: {
        btn: "试着挂断一下",
        deniedBtn: "挂断失败 ♡",
        initial: "系统提示：此电话没有挂断键。",
        replies: [
          "挂断失败：这通电话已设置为「一辈子不挂断」。",
          "还是挂不断。要不再聊一会儿？",
          "别试啦——听筒那头的人，舍不得你挂。",
          "系统已把「挂断键」偷偷换成了「再聊五毛钱的」。"
        ]
      },
      birthday: {
        btn: "许个愿",
        btnDone: "愿望已许下 ♡",
        aria: "吹灭蜡烛，许一个愿",
        ariaDone: "愿望已许下。把它写下来寄给夏雨吧。"
      },
      wish: {
        placeholder: "我希望……",
        share: "把愿望发给夏雨",
        copyLink: "复制愿望链接",
        copiedLink: "链接已复制，去聊天里发给夏雨吧。",
        copiedText: "愿望文字已复制，去聊天里发给他吧。",
        shared: "分享成功，接下来就等他拆开啦 ♡",
        copyFailed: "没能自动复制。请选中上面的链接，手动复制一下吧。",
        empty: "先写下愿望吧。",
        shareTitle: "给夏雨的生日愿望",
        shareText: "我把你的生日愿望封进这里了，打开看看：",
        textPrefix: "我给夏雨的生日愿望：\n\n",
        textSuffix: "\n\n—— Babyy · 2026.12.19",
        arrival: {
          close: "关闭愿望",
          copied: "愿望已复制，好好收着吧 ♡",
          copyFailed: "没能自动复制。请选中愿望文字，手动复制一下吧。"
        }
      },
      warming: {
        defaultReadout: "最暖的月份是 9 月：每 1,000 条消息里有 42.3 次“我爱你”。",
        months: ["4 月", "5 月", "6 月", "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"],
        shortMonths: ["4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
        perDay: [923.6, 542.2, 396.8, 436.3, 237.9, 123.7, 227.4, 129.8, 126.8],
        loveRate: [1.2, 15.3, 20.6, 29.4, 36.7, 42.3, 23.0, 23.4, 32.1],
        partial: [0, 8],
        monthReadout(index) {
          const suffix = this.partial.includes(index) ? "（非完整月）" : "";
          return `${this.months[index]}${suffix} · 每 1,000 条消息里有 ${this.loveRate[index]} 次“我爱你” · 日均 ${this.perDay[index]} 条消息`;
        }
      }
    }
  },

  /* Chinese markup for every [data-i18n] element. */
  zh: {
    "skip": "跳到主要内容",

    "brand.tagline": "不挂断电话亭",
    "nav.birthday": "生日",
    "nav.channels": "五段通话",
    "nav.receipt": "通话账单",
    "nav.warming": "升温记录",
    "nav.boarding": "明年见",

    "birthday.eyebrow": `<span class="eyebrow__no">19</span> 生日特别篇 <span class="eyebrow__line"></span>`,
    "birthday.title": `生日快乐，<span class="birthday__name"><span class="hand">Babyy</span>。</span>`,
    "birthday.lead": "今天全世界都亮了一点，因为这一天有了你。许个愿吧——我在这头替你守着电话。",
    "birthday.hint": "三根蜡烛，一个愿望，和一个跨越很远很远的拥抱。",
    "birthday.music.title": "生日摇篮曲",
    "birthday.music.sub": "先是一小段生日快乐，再回到我们原来的安眠曲。",
    "birthday.wishNote": "愿望已经许好了。如果想把它寄给夏雨，就写下来吧——我会把它折进一封只给他的小信里。",
    "birthday.art.title": "一只插着三根蜡烛的生日蛋糕，旁边是气球，还有戴着派对帽的小鸡和小熊。",
    "birthday.art.desc": "小鸡和小熊围着一个双层蛋糕，为 Babyy 庆祝生日。蜡烛已经点亮，等着一个愿望。",

    "wish.kicker": "下一步 · 把愿望封给夏雨",
    "wish.label": "把生日愿望写下来，寄给夏雨",
    "wish.privacy": "愿望会藏在一个专属链接里。这个网站不会保存它；不过拿到链接的人都能读到，记得只发给夏雨。",
    "wish.seal": "封存这个愿望",
    "wish.letterKicker": "你的愿望已经封好了",
    "wish.letterTitle": "一个愿望，折进一封小小的信里。",
    "wish.letterMeta": "来自 Babyy，带着爱 · 2026.12.19",
    "wish.copyLink": "复制链接",
    "wish.copyText": "复制成文字",
    "wish.linkLabel": "你的愿望链接",
    "wish.localWarn": "这个链接只在这台设备上能打开。先把网站放到网上，或者用“复制成文字”发给他。",
    "wish.edit": "改一改愿望",
    "wish.arrival.eyebrow": "一封给夏雨的生日愿望",
    "wish.arrival.title": "有一封生日愿望，寄到了你这里。",
    "wish.arrival.lead": "Babyy 闭上眼睛许了个愿，然后把它好好封起来，只寄给你。等你准备好，再拆开。",
    "wish.arrival.open": "拆开 Babyy 的愿望",
    "wish.arrival.from": "来自 Babyy，带着爱",
    "wish.arrival.date": "用爱封存 · 2026.12.19",
    "wish.arrival.keep": "继续守着这通电话",
    "wish.arrival.copy": "复制她的愿望",
    "wish.arrival.again": "再读一遍 Babyy 的愿望",

    "hero.eyebrow": `<span class="live-dot"></span> INCOMING CALL <span class="hero__eyebrow-sep">·</span> 生日快乐，Babyy`,
    "hero.hi": "喂，",
    "hero.q": "？",
    "hero.sub": `这通电话，我<em>舍不得挂</em>。`,
    "hero.lead": `一切从一句“babyee, I'm here”开始。隔着一整片屏幕，我们还是把日子过成了「连麦」：<br>
            吃饭要报备，睡前要留线，吵完架也还是想听见你的声音。`,
    "hero.answer": "接听这通电话",
    "hero.peek": "偷偷看一眼通话账单",
    "hero.metaStatus": "通话状态：永久在线",
    "hero.onCall": "通话中",
    "heroArtTitle": "云朵上的 Babyy Koo 电话亭",
    "heroArtDesc": "在星星点点的夜空里，戴着小领巾的小熊站在亮着暖灯的电话亭中，小鸡举着听筒坐在云朵上，一根卷卷的电话线把两颗小星球连在一起。",

    "channels.title": `想你的方式，<br class="br-mobile"><span class="title-keep">不止一种。</span>`,
    "channels.lead": "我翻了翻这 238 天的聊天记录，发现我们的爱，原来一直在这五个频道里循环播放。点一下拨号键，听听那天的我们。",
    "dialer.foot": "5 条留言 · 24h 营业",
    "dialer.hint": "按一下号码，听听那天的我们。",
    "tab.food": "投喂频道",
    "tab.miss": "想你频道",
    "tab.call": "连麦频道",
    "tab.repair": "和好频道",
    "tab.future": "明年见频道",

    "art.food.tag": "CHANNEL 01 · 远程投喂",
    "art.food.title": "小鸡和小熊隔着一块手机屏幕一起吃饭，屏幕里是一碗热腾腾的饭。",
    "art.food.fed": "已投喂",
    "food.title": `“吃了吗”，是我最日常的<em class="hand">告白</em>。`,
    "food.copy": "我最喜欢的聊天，很多都发生在饭点。“吃了吗”“吃什么”“拍给我看看”——好像只要知道你好好吃饭，今天就算过得不错。",
    "food.foot": "远程投喂成功率：100%",

    "art.miss.tag": "CHANNEL 02 · 突然想你",
    "art.miss.title": "小鸡和小熊各自举着纸杯电话，一根红色的线在中间绕成一颗大大的爱心，爱心上方飘着一封情书。",
    "miss.title": `想你这件事，<em class="hand">不分时候</em>。`,
    "miss.copy": "有时候是刚说完再见，有时候是饭吃到一半，有时候只是看到一朵很像你的云。“想你”不需要什么大事发生，只是今天又有一个小小的瞬间，很想你在旁边。",
    "miss.foot": "每日想你次数：无法统计",

    "art.call.tag": "CHANNEL 03 · 别挂哦",
    "art.call.title": "夜晚的星空下，小鸡和小熊戴着睡眼罩，各自躲在云朵里，中间的电话显示通话仍在继续。",
    "call.title": `别挂，<em class="hand">好不好</em>？`,
    "call.copy": "喜欢在电话里听你吃饭、翻书、打哈欠；喜欢你说“要不要挂着？”，然后我们各自忙、各自睡，像把对方放在了枕头旁边。",
    "call.foot": "最长的通话：舍不得结束",

    "art.repair.tag": "CHANNEL 04 · 雨过天晴",
    "art.repair.title": "雨后的彩虹下，小鸡和小熊一起躲在一把拼色雨伞下面，脚边的小水洼映出一颗爱心。",
    "repair.title": `我们吵不散，因为每次都选择<em class="hand">靠近</em>。`,
    "repair.copy": "我们也有过把天聊阴的时候。会误会，会嘴硬，会害怕自己不够好。但每一次把话说开，都让我更确定：我要的不是赢过你，是和你站在一起。",
    "repair.foot": "和好暗号：Just love me genuinely.",

    "art.future.tag": "CHANNEL 05 · 未完待续",
    "art.future.title": "小鸡和小熊站在两朵云上挥手，一架纸飞机沿着虚线飞过，画面下方放着一台准备记录见面的相机。",
    "future.title": `把“以后”，<em class="hand">写成一张票</em>。`,
    "future.copy": "我们已经在聊天里预约了好多“以后”：明年见面，一起拍照，一起吃饭，把存下来的钱花在真正的我们身上。还有说好的那台相机，要用来把我们的明年拍下来。未来还长，慢慢来，但每一步都想和你一起。",
    "future.foot": "“明年”已经被我们提到 97 次。",
    "future.link": "去领我们的登机牌",

    "receipt.title": `爱没办法计费，<br class="br-mobile">但可以留张<em class="hand">凭据</em>。`,
    "receipt.lead": "这 238 天，手机替我们记下了一些笨拙又可爱的数字。数据不会说情话，但它悄悄证明了：我们真的很认真地陪伴着彼此。",
    "receipt.item.messages": "消息往来",
    "receipt.item.late": "深夜消息",
    "receipt.item.lateNote": "22:00–06:00",
    "receipt.item.love": "完整的 “I love you”",
    "receipt.item.miss": "完整的 “I miss you”",
    "receipt.item.files": "照片 / 文件分享",
    "receipt.item.babyy": "Babyy 的可爱拼法",
    "unit.messages": "条",
    "unit.times": "次",
    "receipt.total.label": "合计",
    "receipt.total.value": "真心无价",
    "receipt.paid": "PAID IN FULL · 以全部真心付清",
    "receipt.caption": "由我们真实的聊天记录手工数出 · 2026.04.22 — 12.15",

    "ledger.title": `<span class="hand">22 点以后</span>，是思念营业的时间。`,
    "ledger.copy": "白天各自忙着上课、考试、赶路，到了夜里，话匣子才真正打开。那些困得睁不开眼的时刻，我们还是把今天最后一点力气，留给了屏幕那头的对方。",
    "chart.heading": "我们的生物钟",
    "chart.fallback": "22:00—23:59，我们聊了 16,159 条消息。",
    "chart.foot": `把鼠标或手指放在柱子上，看看每个小时我们聊了多少。<br>最高的一根是晚上十一点（8,227 条），零点也还有 6,722 条——我们真的不想说晚安。`,
    "note.brows.title": "漂亮眉毛认证",
    "note.brows.copy": `Babyy 的眉毛很好看。<br>这不是我瞎说，是本人亲口认证的。`,
    "note.words.eyebrow": "BABYY 语小课堂",
    "note.words.title": "15,030 次，叫的都是你。",
    "note.words.copy": "换着花样拼写，其实都是“我在叫你”的意思。",

    "finale.title": `<span class="finale__title-part">明年，</span><span class="finale__title-part"><span class="finale__title-hand hand">见面吧</span>。</span>`,
    "finale.lead": "未来还看不见，但我们可以先把约定写下来。登机口写“有你的地方”，座位要“靠窗、牵着手”。",
    "ticket.tagline": "恋爱航班 · 不设返程",
    "ticket.from.label": "FROM · 出发地",
    "ticket.from.value": "现在的我",
    "ticket.to.label": "TO · 目的地",
    "ticket.to.value": "明年的你",
    "ticket.date": "2027 · 明年",
    "ticket.gate": "有你的地方",
    "ticket.seat": "靠窗 · 牵着手",
    "ticket.boarding": "心跳加速时",
    "ticket.class": "一心一意",
    "ticket.status": "等你登机",
    "ticket.fineprint": "请携带：所有没说完的晚安、没给完的拥抱，以及一台要拍很多很多合照的相机。",
    "stub.head": "STUB · 乘机联",
    "stub.dest": "明年的你",
    "stub.gate": "见面",
    "stub.seat": "靠窗",
    "stub.stampMain": "如约而至",
    "stub.stampSub": "2027 · 见面站",

    "letter.to": "TO: 我最爱的 Babyy",
    "letter.from": "FROM: 夏雨",
    "letter.title": `见字如面，<br><span class="hand">也见心。</span>`,
    "letter.greeting": "Babyy：",
    "letter.p1": "我翻完这些天的聊天记录，最想说的还是那句：谢谢你。",
    "letter.p2": "谢谢你在我胡思乱想的时候，一遍遍告诉我你爱我；也谢谢你在害怕、委屈的时候，愿意把真心话留给我。",
    "letter.p3": "我们都不是完美的大人，会嘴硬，会误解，会不知道怎么把“在乎”说得好听。但每一次把话说开以后，我还是只想走向你。",
    "letter.p4": "明年见面那天，我想先抱抱你，再一起吃饭、拍照，把想念好好兑现。在这之前，电话别挂。",
    "letter.p5": "我一直在。",
    "letter.sign": `—— 夏雨 <span aria-hidden="true">♡</span>`,
    "letter.ps": "P.S. 这通电话，不准挂哦。",

    "warming.eyebrow": `<span class="eyebrow__no">03</span> 我们是这样升温的 <span class="eyebrow__line"></span>`,
    "warming.title": `我们不是越来越热闹，<br class="br-mobile">是越来越<em class="hand">暖</em>。`,
    "warming.lead": "我回头看了一遍这 238 天的聊天，想看看我们到底是怎么变熟的。消息变少了，可每条消息里的爱变多了。这大概就是我们升温的样子。",
    "warming.chart.title": "238 天，长什么样",
    "warming.fallback": "从 4 月到 9 月，每 1,000 条消息里的“我爱你”从 1.2 次升到 42.3 次，而日均消息从 923.6 条降到 123.7 条。",
    "warming.legend.line": "每 1,000 条消息里的“我爱你”",
    "warming.legend.bars": "每个活跃日的消息数",
    "warming.legend.note": "4 月为首 9 天 · 12 月为首 15 天",
    "warming.quote.eyebrow": "一句话版本",
    "warming.quote": `电话<em class="hand">安静</em>了，<br>爱却更<em class="hand">清楚</em>了。`,
    "warming.quote.body": "让我们靠近的不是消息数量，是认真。",
    "warming.quote.stamp": "238 天",
    "warming.stage1.date": "4 月 22 日 — 5 月 19 日 · 正式在一起之前",
    "warming.stage1.title": "心动开始",
    "warming.stage1.body": "一切从一句“babyee, I'm here”开始。还没正式在一起的前 28 天，我们就发了 18,270 条消息。电话线从第一天起就很忙。",
    "warming.stage1.fact": "28 天，18,270 条消息",
    "warming.stage2.date": "5 月 20 日 — 7 月 31 日 · 正式在一起",
    "warming.stage2.title": "我们成立",
    "warming.stage2.body": "5 月 20 日，我们正式在一起。爱变成了口头禅：每 1,000 条消息里的“我爱你”从 1.2 次升到 23.8 次，也开始认真说“明年”、“未来的妻子”、“我们的家”。",
    "warming.stage2.fact": "每 1,000 条消息里，有 23.8 次“我爱你”",
    "warming.stage3.date": "8 月 1 日 — 10 月 31 日 · 安静下来的季节",
    "warming.stage3.title": "习惯成自然",
    "warming.stage3.body": "消息慢了下来——从夏天的 32,280 条降到 18,136 条；但每 1,000 条里的“我爱你”升到 32.5 次，“早安”出现了 60 次。我们不再需要每分钟都说话，也知道我们还是我们。",
    "warming.stage3.fact": "每 1,000 条里有 32.5 次“我爱你”",
    "warming.stage4.date": "11 月 1 日 — 12 月 15 日 · 重新选择彼此",
    "warming.stage4.title": "还是选择你",
    "warming.stage4.body": "只有 5,797 条消息，但提到“打电话”的比例达到最高（17.3 次 / 1,000 条），“对不起、理解、说开”这类和好的词也达到最高（9.0 次 / 1,000 条）。我们不是最热闹的一段，而是更认真地在选择彼此。",
    "warming.stage4.fact": "每 1,000 条里，17.3 次提到打电话，9.0 次是和好的词",
    "warming.method": "统计口径：每 1,000 条 Message 记录里出现的“我爱你”；柱状图是每个活跃日的消息数。4 月只算 9 天，12 月只算 15 天。“打电话”和“和好的词”也是按关键词组同样计算。数据量不出爱，只能照出我们习惯的形状。",

    "footer.copy": `挂断？才不要。<br>这通电话从 2026.04.22 开始，设置成了“一辈子不挂断”。`,
    "footer.bottom.copy": "© 2026 夏雨 × Babyy",
    "footer.bottom.built": "用 74,483 条聊天记录做的电话亭",
    "footer.bottom.top": "回到听筒 ↑"
  }
};
