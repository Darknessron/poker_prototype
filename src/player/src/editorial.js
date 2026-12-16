// Localised strings are ordered zh-Hant, zh-Hans, en.
const articles = [
  {
    id: 'pressure-points', cat: 'event', day: 16, image: 'news-showdown', target: 'pressure',
    title: ['週三高壓賽今晚開賽', '周三高压赛今晚开赛', 'Wednesday High Pressure returns with an even split'],
    body: [
      ['12 月 16 日（週三）高壓賽於香港時間 19:00 開賽，入場費為 HK$800。延遲入場至 21:00，已預先登記的選手亦須到場報到。',
       '12 月 16 日（周三）高压赛于香港时间 19:00 开赛，入场费为 HK$800。延迟入场至 21:00，已预先登记的选手也须到场报到。',
       'Wednesday High Pressure starts at 19:00 HKT on 16 December. Entry is HK$800. Late registration closes at 21:00. Players who pre-register must also check in at the venue.'],
      ['所有進入獎勵圈的選手平分本場積分。即使兩名選手的籌碼量不同，只要同樣晉級獎勵圈，所得積分便相同。',
       '所有进入奖励圈的选手平分本场积分。即使两名选手的筹码量不同，只要同样晋级奖励圈，所得积分便相同。',
       'Every player who reaches the points threshold receives an equal share of the prize pool, regardless of stack size.']
    ]
  },
  {
    id: 'arrival', cat: 'notice', day: 15, image: 'news-check-in', target: 'faq',
    title: ['預先登記後的報到安排', '预先登记后的报到安排', 'Checking in after pre-registration'],
    body: [
      ['抵達場館後，請在接待處出示已登記的賽事頁面，讓職員核對場次及會員編號。同行選手請各自辦理報到。',
       '抵达场馆后，请在接待处出示已登记的赛事页面，让工作人员核对场次及会员编号。同行选手请各自办理报到。',
       'On arrival, show the event page with your pre-registration at reception. Staff will check the event and your member number. Each player in a group should check in separately.'],
      ['請留意開賽和截止入場兩個時間。若希望由首個級別開始參賽，請預留時間在開賽前完成報到及入座。',
       '请留意开赛和截止入场两个时间。如希望从首个级别开始参赛，请预留时间在开赛前完成报到并入座。',
       'Check both the start time and the registration deadline. To play from the first level, allow time to check in and take your seat before play begins.']
    ]
  },
  {
    id: 'friday-turbo', cat: 'event', day: 14, image: 'news-weekday-cash', target: 'friday',
    title: ['週五閃電賽每級 15 分鐘，晚間七時開賽', '周五闪电赛每级 15 分钟，晚间七时开赛', 'Friday Turbo starts at 19:00 with 15-minute levels'],
    body: [
      ['12 月 18 日（週五）閃電賽於香港時間 19:00 開賽。每位選手以 20,000 籌碼起步，盲注每 15 分鐘調整一次。',
       '12 月 18 日（周五）闪电赛于香港时间 19:00 开赛。每位选手以 20,000 筹码起步，盲注每 15 分钟调整一次。',
       'Friday Turbo begins at 19:00 HKT on 18 December. Each player starts with 20,000 chips. Blinds increase every 15 minutes.'],
      ['入場費為 HK$300，延遲入場至 21:30。下班後才到場的選手，可先查看賽事時鐘，了解當前盲注及距離下一級的時間。',
       '入场费为 HK$300，延迟入场至 21:30。下班后才到场的选手，可先查看赛事时钟，了解当前盲注及距离下一级的时间。',
       'Entry is HK$300 and late registration closes at 21:30. If you are arriving after work, the tournament clock shows the current blinds and time left in the level.']
    ]
  },
  {
    id: 'sunday-bounty', cat: 'event', day: 13, image: 'news-saturday-stack', target: 'mystery',
    title: ['週日神秘賞金賽 12 月 20 日舉行', '周日神秘赏金赛 12 月 20 日举行', 'Sunday Mystery Bounty set for 20 December'],
    body: [
      ['神秘賞金賽於 12 月 20 日（週日）香港時間 14:00 開賽，入場費為 HK$600。每位選手起始籌碼為 20,000，每級 30 分鐘。',
       '神秘赏金赛于 12 月 20 日（周日）香港时间 14:00 开赛，入场费为 HK$600。每位选手起始筹码为 20,000，每级 30 分钟。',
       'Sunday Mystery Bounty begins at 14:00 HKT on 20 December. Entry is HK$600. Players start with 20,000 chips and each level lasts 30 minutes.'],
      ['本場截止入場時間為 18:00。賞金階段開始時，賽事總監會在場內公布抽取資格及程序。',
       '本场截止入场时间为 18:00。赏金阶段开始时，赛事总监会在场内公布抽取资格及程序。',
       'Registration closes at 18:00. When the bounty stage begins, the tournament director will announce who qualifies for the draw and how to take part.']
    ]
  },
  {
    id: 'clock', cat: 'guide', day: 11, image: 'news-cash-blinds', target: 'rules',
    title: ['從賽事時鐘看懂盲注與休息時間', '从赛事时钟看懂盲注与休息时间', 'Reading the tournament clock'],
    body: [
      ['時鐘上的兩個盲注數字依次代表小盲注和大盲注。例如「100 / 200」表示小盲注為 100，大盲注為 200。前注另列，不包括在這兩個數字內。',
       '时钟上的两个盲注数字依次代表小盲注和大盲注。例如「100 / 200」表示小盲注为 100，大盲注为 200。前注另列，不包括在这两个数字内。',
       'The first blind is the small blind and the second is the big blind. At 100 / 200, the small blind is 100 and the big blind is 200. Any ante is listed separately.'],
      ['比賽期間，倒數顯示本級剩餘時間。進入休息時段後，倒數改為顯示距離復賽的時間。若賽事暫停，請等候賽事總監公布復賽安排。',
       '比赛期间，倒数显示本级剩余时间。进入休息时段后，倒数改为显示距离复赛的时间。若赛事暂停，请等候赛事总监公布复赛安排。',
       'During play, the clock counts down to the end of the level. On a scheduled break, it shows the time until play resumes. If play is paused, wait for the tournament director’s announcement.']
    ]
  },
  {
    id: 'directions', cat: 'notice', day: 10, image: 'news-table', target: 'club',
    title: ['到場指南｜由荔枝角站前往體驗館', '到场指南｜由荔枝角站前往体验馆', 'Getting to the studio from Lai Chi Kok Station'],
    body: [
      ['香港德州撲克體驗館位於九龍長沙灣青山道 489–491 號香港工業中心。乘搭港鐵的選手可於荔枝角站下車，步行前往香港工業中心。',
       '香港德州扑克体验馆位于九龙长沙湾青山道 489–491 号香港工业中心。乘坐港铁的选手可在荔枝角站下车，步行前往香港工业中心。',
       'Hong Kong Poker Studio is in Hong Kong Industrial Centre, 489–491 Castle Peak Road, Cheung Sha Wan, Kowloon. Take the MTR to Lai Chi Kok Station. The centre is a short walk from the station.'],
      ['場館每日 09:00 至 22:00 開放。各場賽事的報到及截止入場時間不同，出發前請先核對所選場次。',
       '场馆每日 09:00 至 22:00 开放。各场赛事的报到及截止入场时间不同，出发前请先核对所选场次。',
       'The studio opens daily from 09:00 to 22:00 HKT. Check the times for your event before travelling, as registration hours vary.']
    ]
  }
];

const reading = {
  rules: {
    title: ['賽事規則', '赛事规则', 'Tournament rules'],
    sections: [
      {
        heading: ['報到與座位', '报到与座位', 'Check-in and seating'],
        text: ['請於截止入場前到接待處報到，按職員編配的桌號及座位入座。需要調動座位時，請先通知場內職員。',
               '请于截止入场前到接待处报到，按工作人员分配的桌号及座位入座。需要调动座位时，请先通知场内工作人员。',
               'Check in at reception before registration closes. Take your assigned seat and speak to the floor staff before changing tables or seats.']
      },
      {
        heading: ['盲注與前注', '盲注与前注', 'Blinds and antes'],
        text: ['各場賽事的起始籌碼、盲注及每級時間見賽事詳情。升級時，已開始的一手牌沿用原級別，新級別由下一手開始生效。',
               '各场赛事的起始筹码、盲注及每级时间见赛事详情。升级时，已开始的一手牌沿用原级别，新级别从下一手开始生效。',
               'Check the event details for starting stacks, blinds and level lengths. A hand in progress finishes at the current level. New blinds and antes apply from the next hand.']
      },
      {
        heading: ['牌桌禮儀', '牌桌礼仪', 'Table etiquette'],
        text: ['請依次行動，將面額較大的籌碼放在容易看見的位置。一手牌尚未結束前，請勿公開底牌或討論其他選手的牌。',
               '请依次行动，将面额较大的筹码放在容易看见的位置。一手牌尚未结束前，请勿公开底牌或讨论其他选手的牌。',
               'Act in turn and keep higher-value chips visible. While a hand is in progress, keep your cards private and avoid discussing other players’ hands.']
      },
      {
        heading: ['休息與裁決', '休息与裁决', 'Breaks and rulings'],
        text: ['休息時請把賽事籌碼留在桌上，並於復賽前返回座位。如有爭議，請保留桌面原狀，由發牌員通知賽事總監到場處理。',
               '休息时请把赛事筹码留在桌上，并于复赛前返回座位。如有争议，请保留桌面原状，由发牌员通知赛事总监到场处理。',
               'Leave tournament chips on the table during breaks and return before play resumes. In a dispute, ask the dealer to call the tournament director and leave the cards and chips in place.']
      }
    ]
  },
  faq: {
    title: ['常見問題', '常见问题', 'Frequently asked questions'],
    sections: [
      {
        heading: ['預先登記後還要報到嗎？', '预先登记后还要报到吗？', 'Do I need to check in if I pre-register?'],
        text: ['需要。請於截止入場前到接待處出示賽事頁面，核對會員編號。座位由場內職員編配，入場手續在現場辦理。',
               '需要。请于截止入场前到接待处出示赛事页面，核对会员编号。座位由场内工作人员分配，入场手续在现场办理。',
               'Yes. Show the event page at reception before registration closes. Staff will check your member number, complete your entry and assign a seat.']
      },
      {
        heading: ['收藏賽事後是否已完成登記？', '收藏赛事后是否已完成登记？', 'Does saving an event register me?'],
        text: ['收藏方便你稍後查看賽程。如要參賽，請在賽事詳情選擇「預先登記」，核對日期、時間及入場費後確認。',
               '收藏方便你稍后查看赛程。如要参赛，请在赛事详情选择「预先登记」，核对日期、时间及入场费后确认。',
               'Saving an event keeps it handy for later. To enter, select pre-registration on the event page and confirm the date, time and entry fee.']
      },
      {
        heading: ['開賽後仍可入場嗎？', '开赛后仍可入场吗？', 'Can I enter after play begins?'],
        text: ['如場次接受延遲入場，請於該場截止時間前到場報到。可供入座的名額以接待處確認為準。',
               '如场次接受延迟入场，请于该场截止时间前到场报到。可供入座的名额以接待处确认为准。',
               'If the event offers late registration, check in before the stated deadline. Reception will confirm seat availability.']
      },
      {
        heading: ['如何核對即時賽況？', '如何核对即时赛况？', 'How current are the live standings?'],
        text: ['賽事頁面列出最近更新時間。若資料延遲，請參閱場內螢幕或向賽事職員查詢。排名會隨籌碼量變動，最終名次以正式賽果為準。',
               '赛事页面列出最近更新时间。若数据延迟，请查看场内屏幕或向赛事工作人员查询。排名会随筹码量变动，最终名次以正式赛果为准。',
               'The event page shows the last update time. If updates are delayed, check the venue screens or ask the floor staff. Chip counts can change the live order. Final placings appear in the results.']
      }
    ]
  },
  about: {
    title: ['關於 River Room', '关于 River Room', 'About River Room'],
    sections: [
      {
        heading: ['香港德州撲克體驗館', '香港德州扑克体验馆', 'Hong Kong Poker Studio'],
        text: ['River Room 提供香港德州撲克體驗館的賽程、場館公告及公開賽果，方便選手安排到場時間，追蹤正在進行的賽事。',
               'River Room 提供香港德州扑克体验馆的赛程、场馆公告及公开赛果，方便选手安排到场时间，追踪正在进行的赛事。',
               'River Room brings together the tournament calendar, venue notices and public results for Hong Kong Poker Studio. Plan your visit and follow events as they unfold.']
      },
      {
        heading: ['參賽查詢', '参赛查询', 'Event enquiries'],
        text: ['查詢交通、開放時間及聯絡方法，請查看場館資訊。如需核對個別場次，請向職員提供賽事名稱和日期。',
               '查询交通、开放时间及联系方式，请查看场馆信息。如需核对个别场次，请向工作人员提供赛事名称和日期。',
               'The venue page lists directions, opening hours and contact details. When asking about a specific tournament, include its name and date.']
      }
    ]
  },
  privacy: {
    title: ['私隱政策', '隐私政策', 'Privacy policy'],
    sections: [
      {
        heading: ['公開暱稱', '公开昵称', 'Public nickname'],
        text: ['你可在「個人」的私隱設定中選擇是否公開暱稱。請避免使用電話號碼、電郵地址或其他私人資料作為暱稱。',
               '你可在「个人」的隐私设置中选择是否公开昵称。请避免使用电话号码、电子邮箱或其他私人信息作为昵称。',
               'Your profile lets you choose whether to display your nickname publicly. Avoid including a phone number, email address or other personal details in your nickname.']
      },
      {
        heading: ['裝置上的記錄', '设备上的记录', 'Records on this device'],
        text: ['收藏、預先登記及通知設定只在本次使用期間保留。重新載入或關閉頁面後，這些變更會清除。River Room 不會把這些記錄傳送至場館或其他裝置。',
               '收藏、预先登记及通知设置只在本次使用期间保留。重新加载或关闭页面后，这些更改会清除。River Room 不会把这些记录发送至场馆或其他设备。',
               'Saved events, pre-registrations and notification settings last for this session. Reloading or closing the page clears your changes. River Room does not send these records to the venue or other devices.']
      },
      {
        heading: ['外部連結', '外部链接', 'External links'],
        text: ['如你選擇開啟地圖、場館網站或通訊服務，相關服務供應商會按其私隱政策處理資料。',
               '如你选择打开地图、场馆网站或通信服务，相关服务提供商会按其隐私政策处理信息。',
               'If you open a map, venue website or messaging service, the provider’s own privacy policy applies.']
      }
    ]
  },
  terms: {
    title: ['使用條款', '使用条款', 'Terms of use'],
    sections: [
      {
        heading: ['賽事資訊', '赛事信息', 'Event information'],
        text: ['賽程、盲注結構和公開排名可能因現場情況而調整。請核對資料更新時間。遇有變更，請依照場內最新公布的安排。',
               '赛程、盲注结构和公开排名可能因现场情况而调整。请核对信息更新时间。如有变更，请按照场内最新公布的安排。',
               'The schedule, blind structure and published standings may change during an event. Check the last update time and follow the latest announcements at the venue.']
      },
      {
        heading: ['登記與入場', '登记与入场', 'Registration and entry'],
        text: ['預先登記只在本次使用期間保留，座位須由接待處確認。請在現場完成報到及入場手續。River Room 不會收取入場費或處理款項。',
               '预先登记只在本次使用期间保留，座位须由接待处确认。请在现场完成报到及入场手续。River Room 不会收取入场费或处理款项。',
               'Pre-registration lasts for this session. Reception confirms seats and handles check-in and entry at the venue. River Room does not collect entry fees or process payments.']
      }
    ]
  }
};
