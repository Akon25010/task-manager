
      (function () {
        'use strict';

        /* ---------- Helpers ---------- */
        function $(id) { return document.getElementById(id); }
        function esc(s) {
          return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        }
        function pad(n) { return (n < 10 ? '0' : '') + n; }
        function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
        function todayStr() { return isoOf(new Date()); }
        function offsetStr(days) { var d = new Date(); d.setDate(d.getDate() + days); return isoOf(d); }
        function isRealIso(iso) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return false;
          var p = iso.split('-');
          var y = Number(p[0]), mo = Number(p[1]), da = Number(p[2]);
          var d = new Date(y, mo - 1, da);
          return d.getFullYear() === y && d.getMonth() === mo - 1 && d.getDate() === da;
        }
        function dayDiff(iso) {
          var t = new Date(todayStr() + 'T00:00:00');
          var d = new Date(iso + 'T00:00:00');
          return Math.round((d - t) / 86400000);
        }
        function fmtDue(iso) {
          var p = iso.split('-');
          return Number(p[1]) + '/' + Number(p[2]);
        }
        var PRI = {
          high: { w: 3 },
          mid:  { w: 2 },
          low:  { w: 1 }
        };
        var CAT_EN = { '学校': 'School', '勉強': 'Study', '仕事': 'Work', '生活': 'Life', 'その他': 'Other' };
        var CAT_JA = { '学校': '学校', '勉強': '勉強', '仕事': '仕事', '生活': '生活', 'その他': 'その他' };

        /* ---------- Language (日本語 / English) ---------- */
        var LANG_KEY = 'taskManagerLangV1';
        var lang = 'ja';
        try { var savedLang = localStorage.getItem(LANG_KEY); if (savedLang === 'en' || savedLang === 'ja') lang = savedLang; } catch (e) {}
        var STR = {
          ja: {
            brandTitle: 'タスク管理アプリ', brandSub: 'WebアプリケーションI 提出作品',
            themeToDark: 'ダークモード', themeToLight: 'ライトモード',
            exportLabel: '保存（JSON）', importLabel: '読み込み',
            lblTotal: 'すべてのタスク', lblActive: '未完了', lblDone: '完了', lblOverdue: '期限切れ',
            lblProgress: '完了率',
            progressEmpty: 'タスクを追加すると、ここに進み具合が出ます。',
            progressDone: function(d, t, o){ return d + ' / ' + t + ' 件が完了しています。' + (o ? ' 期限切れが ' + o + ' 件あります。' : ''); },
            reminderTitle: 'リマインダー', notifyOn: 'ブラウザ通知をオンにする', notifyEnabled: '通知はオンです', notifyUnsupported: 'このブラウザは通知に対応していません',
            reminderNone: 'リマインダーが来ているタスクはありません。期限とリマインダーを設定すると、ここに出ます。',
            reminderDueNow: '今、お知らせ中', reminderUpcoming: 'もうすぐお知らせ',
            formNew: '新しいタスク', formEdit: 'タスクを編集', formSub: 'タイトルを入れて「追加する」を押してください。',
            editingNote: '編集中です。終わったら「更新する」を押してください。',
            lblTitle: 'タスク名', lblReq: '*必須', titlePlaceholder: '例：レポートを書く', titleErr: 'タスク名を入力してください。',
            lblMemo: 'メモ', memoPlaceholder: 'くわしい内容、場所、準備するものなど',
            lblCat: 'カテゴリ', lblDue: '期限', lblReminder: 'リマインダー（お知らせ）',
            lblRemindHour: 'リマインダーの時', lblRemindMinute: 'リマインダーの分',
            reminderHint: '期限の前、設定した時・分に、このページの上の「リマインダー」に出ます。',
            remOpts: ['なし', '期限の日', '1日前', '3日前', '1週間前', '1ヶ月前'],
            lblRegular: 'よくやるタスク', regularHint: 'よくやるタスクは、ボタンを押すだけで設定できます。完了すると、次のタスクが自動で作られます。', regNone: 'なし', regDaily: '毎日', regWeekly: '毎週', regMonthly: '毎月',
            lblRepeat: '繰り返し', repeatHint: 'よくやるタスク用です。完了すると、設定した時・分で次のタスクが自動で作られます。「○分ごと」を選ぶと、完了するまで○分ごとにお知らせします。',
            lblRepeatHour: '繰り返しの時', lblRepeatMinute: '繰り返しの分',
            repOpts: ['繰り返しなし', '毎日', '毎週', '毎月', '○分ごと'],
            repeatChip: function(r, time, mins, every){ if (r === 'interval') return every === false ? (mins || 10) + '分ごと・1回だけお知らせ' : (mins || 10) + '分ごとに繰り返し'; var base = r === 'daily' ? '毎日繰り返し' : r === 'weekly' ? '毎週繰り返し' : '毎月繰り返し'; return base + ' ' + (time || '09:00'); },
            lblRemindEvery: '毎回お知らせ', remindEveryHint: 'ON：完了するまで○分ごとにお知らせします。OFF：1回だけお知らせして止まります。',
            lblInterval: '繰り返しの間隔（分）', intervalHint: '選んだ分数ごとに、上の「リマインダー」とブラウザ通知でお知らせします。タスクを完了すると止まります。',
            intervalOpts: ['5分ごと', '10分ごと', '15分ごと', '20分ごと', '30分ごと', '60分ごと（1時間）'],
            intervalEvery: function(m){ return m + '分ごとにお知らせ'; }, intervalOnce: function(m){ return m + '分ごと・1回だけお知らせ'; }, intervalNext: function(m){ return 'あと' + m + '分でお知らせ'; }, intervalNotifyBody: function(m){ return m + '分ごとのリマインダーです。タスクを確認してください。'; },
            toastNext: '完了！次の繰り返しタスクを作りました',
            lblPri: '優先度', priHigh: '高', priMid: '中', priLow: '低',
            priHighAction: '最初にやる', priMidAction: 'ふつう', priLowAction: 'あとでOK',
            plHigh: '赤 ＝ 高', plMid: '黄 ＝ 中', plLow: '青 ＝ 低',
            plHighDesc: 'いちばん大切。最初にやる。', plMidDesc: 'ふつう。大切の次にやる。', plLowDesc: '急がない。あとでOK。',
            priBanner: function(p){ return p === 'high' ? '高 · 最初にやる' : p === 'mid' ? '中 · ふつう' : '低 · あとでOK'; },
            priSym: function(p){ return p === 'high' ? '▲▲' : p === 'mid' ? '▲' : '▼'; },
            add: '追加する', update: '更新する', cancel: 'キャンセル',
            searchPh: 'タスク名・メモで検索…',
            tabAll: 'すべて', tabActive: '未完了', tabDone: '完了',
            catAll: 'カテゴリ：すべて', priAll: '優先度：すべて',
            sortDue: '並び替え：期限が近い順', sortPri: '優先度が高い順', sortNew: '新しい順', sortTitle: '名前順',
            listTitle: 'タスク一覧', showing: function(n){ return '（' + n + ' 件を表示）'; },
            clearDone: '完了したタスクをすべて削除',
            deleteTitle: 'このタスクを削除しますか？', deleteOk: '削除する',
            clearTitle: '完了したタスクをすべて削除しますか？', clearOk: 'すべて削除',
            deleteMsg: function(title){ return '「' + title + '」を削除します。この操作は元に戻せません。'; },
            clearMsg: function(n){ return '完了したタスク ' + n + ' 件をすべて削除します。この操作は元に戻せません。'; },
            priLabel: function(p){ return (p === 'high' ? '▲▲ 高 · 最初にやる' : p === 'mid' ? '▲ 中 · ふつう' : '▼ 低 · あとでOK'); },
            catLabel: function(c){ return CAT_JA[c] || c; },
            dueDone: function(d){ return fmtDue(d) + ' 期限'; },
            dueOverdue: function(d, n){ return fmtDue(d) + ' ・ ' + n + '日 期限切れ'; },
            dueToday: function(d){ return fmtDue(d) + ' ・ 今日まで'; },
            dueTomorrow: function(d){ return fmtDue(d) + ' ・ 明日まで'; },
            dueLeft: function(d, n){ return fmtDue(d) + ' ・ あと' + n + '日'; },
            remindChip: function(days, time){ var base = days === 0 ? '期限の日' : days === 1 ? '1日前' : days === 3 ? '3日前' : days === 30 ? '1ヶ月前' : '1週間前'; return base + ' ' + (time || '09:00') + ' にお知らせ'; },
            remindWhen: function(days, diff){ if (diff < 0) return '期限切れ'; if (diff === 0) return '期限は今日'; if (diff === 1) return '期限は明日'; return '期限まであと' + diff + '日'; },
            emptyTitle: 'タスクはまだありません', emptyBody: '左のフォームから最初のタスクを追加してください。',
            noMatchTitle: '条件に合うタスクがありません', noMatchBody: '検索の言葉や、絞り込みの条件を変えてみてください。', resetFilters: '絞り込みをリセット',
            toastAdded: 'タスクを追加しました', toastUpdated: 'タスクを更新しました', toastDeleted: 'タスクを削除しました',
            toastDone: '完了にしました', toastUndone: '未完了に戻しました', toastCleared: '完了したタスクを削除しました',
            toastSaved: 'JSONファイルに保存しました',
            toastLoaded: function(n){ return n + ' 件のタスクを読み込みました'; },
            toastLoadFail: '読み込めませんでした。JSONファイルを確認してください',
            toastNotifyOn: 'ブラウザ通知をオンにしました', toastNotifyDenied: '通知が許可されませんでした',
            markDone: '完了にする', markUndone: '未完了に戻す', editLabel: '編集する', deleteLabel: '削除する'
          },
          en: {
            brandTitle: 'Task Manager', brandSub: 'Web Application I — Submission',
            themeToDark: 'Dark mode', themeToLight: 'Light mode',
            exportLabel: 'Save (JSON)', importLabel: 'Load',
            lblTotal: 'All tasks', lblActive: 'Not done', lblDone: 'Done', lblOverdue: 'Overdue',
            lblProgress: 'Completion',
            progressEmpty: 'Add a task to see your progress here.',
            progressDone: function(d, t, o){ return d + ' of ' + t + ' tasks completed.' + (o ? ' ' + o + ' overdue.' : ''); },
            reminderTitle: 'Reminders', notifyOn: 'Enable browser notifications', notifyEnabled: 'Notifications are on', notifyUnsupported: 'This browser does not support notifications',
            reminderNone: 'No reminders are due. Set a due date and a reminder on a task and it will appear here.',
            reminderDueNow: 'Reminder due now', reminderUpcoming: 'Reminder coming up',
            formNew: 'New Task', formEdit: 'Edit Task', formSub: 'Enter a title and press “Add”.',
            editingNote: 'Editing — press “Update” when finished.',
            lblTitle: 'Task name', lblReq: '*Required', titlePlaceholder: 'e.g. Write a report', titleErr: 'Please enter a task name.',
            lblMemo: 'Memo', memoPlaceholder: 'Details, place, things to prepare…',
            lblCat: 'Category', lblDue: 'Due date', lblReminder: 'Reminder',
            lblRemindHour: 'Reminder hour', lblRemindMinute: 'Reminder minute',
            reminderHint: 'It will appear in “Reminders” at the top of this page before the due date, at the hour and minute you set.',
            remOpts: ['None', 'On the due date', '1 day before', '3 days before', '1 week before', '1 month before'],
            lblRegular: 'Regular task', regularHint: 'For tasks you do often — just tap a button. When you finish one, the next task is created automatically.', regNone: 'None', regDaily: 'Daily', regWeekly: 'Weekly', regMonthly: 'Monthly',
            lblRepeat: 'Repeat', repeatHint: 'For tasks you do often. When you complete one, the next is created automatically at the hour and minute you set. Choose “Every X minutes” to be reminded every X minutes until you complete it.',
            lblRepeatHour: 'Repeat hour', lblRepeatMinute: 'Repeat minute',
            repOpts: ['No repeat', 'Daily', 'Weekly', 'Monthly', 'Every X minutes'],
            repeatChip: function(r, time, mins, every){ if (r === 'interval') return every === false ? 'Every ' + (mins || 10) + ' min · remind once only' : 'Repeats every ' + (mins || 10) + ' min'; var base = r === 'daily' ? 'Repeats daily' : r === 'weekly' ? 'Repeats weekly' : 'Repeats monthly'; return base + ' at ' + (time || '09:00'); },
            lblRemindEvery: 'Remind every time', remindEveryHint: 'ON: remind every X minutes until you complete the task. OFF: remind only once, then stop.',
            lblInterval: 'Repeat interval', intervalHint: 'You will be reminded every chosen number of minutes in the Reminders panel above (and by browser notification if enabled), until you complete the task.',
            intervalOpts: ['Every 5 min', 'Every 10 min', 'Every 15 min', 'Every 20 min', 'Every 30 min', 'Every 60 min (1 hour)'],
            intervalEvery: function(m){ return 'Every ' + m + ' min'; }, intervalOnce: function(m){ return 'Every ' + m + ' min · once only'; }, intervalNext: function(m){ return 'Next reminder in ' + m + ' min'; }, intervalNotifyBody: function(m){ return 'Your every-' + m + '-minute reminder — time to check this task.'; },
            toastNext: 'Done! Next repeat task created',
            lblPri: 'Priority', priHigh: 'High', priMid: 'Medium', priLow: 'Low',
            priHighAction: 'Do first', priMidAction: 'Normal', priLowAction: 'Can wait',
            plHigh: 'Red = High', plMid: 'Yellow = Medium', plLow: 'Blue = Low',
            plHighDesc: 'Most important. Do it first.', plMidDesc: 'Normal. Do it after High.', plLowDesc: 'Not urgent. Can wait.',
            priBanner: function(p){ return p === 'high' ? 'HIGH · Do first' : p === 'mid' ? 'MEDIUM · Normal' : 'LOW · Can wait'; },
            priSym: function(p){ return p === 'high' ? '▲▲' : p === 'mid' ? '▲' : '▼'; },
            add: 'Add', update: 'Update', cancel: 'Cancel',
            searchPh: 'Search tasks…',
            tabAll: 'All', tabActive: 'Not done', tabDone: 'Done',
            catAll: 'Category: All', priAll: 'Priority: All',
            sortDue: 'Sort: Due date', sortPri: 'Sort: Priority', sortNew: 'Sort: Newest', sortTitle: 'Sort: Name',
            listTitle: 'Task list', showing: function(n){ return '(showing ' + n + ')'; },
            clearDone: 'Delete all completed tasks',
            deleteTitle: 'Delete this task?', deleteOk: 'Delete',
            clearTitle: 'Delete all completed tasks?', clearOk: 'Delete all',
            deleteMsg: function(title){ return 'This will delete “' + title + '”. It cannot be undone.'; },
            clearMsg: function(n){ return 'This will delete all ' + n + ' completed tasks. It cannot be undone.'; },
            priLabel: function(p){ return (p === 'high' ? '▲▲ High · Do first' : p === 'mid' ? '▲ Medium · Normal' : '▼ Low · Can wait'); },
            catLabel: function(c){ return CAT_EN[c] || c; },
            dueDone: function(d){ return fmtDue(d) + ' Due'; },
            dueOverdue: function(d, n){ return fmtDue(d) + ' · ' + n + 'd overdue'; },
            dueToday: function(d){ return fmtDue(d) + ' · Due today'; },
            dueTomorrow: function(d){ return fmtDue(d) + ' · Due tomorrow'; },
            dueLeft: function(d, n){ return fmtDue(d) + ' · ' + n + ' days left'; },
            remindChip: function(days, time){ var base = days === 0 ? 'Remind on due date' : days === 1 ? 'Remind 1 day before' : days === 3 ? 'Remind 3 days before' : days === 30 ? 'Remind 1 month before' : 'Remind 1 week before'; return base + ' at ' + (time || '09:00'); },
            remindWhen: function(days, diff){ if (diff < 0) return 'Overdue'; if (diff === 0) return 'Due today'; if (diff === 1) return 'Due tomorrow'; return 'Due in ' + diff + ' days'; },
            emptyTitle: 'No tasks yet', emptyBody: 'Add your first task from the form on the left.',
            noMatchTitle: 'No matching tasks', noMatchBody: 'Try changing your search word or filters.', resetFilters: 'Reset filters',
            toastAdded: 'Task added', toastUpdated: 'Task updated', toastDeleted: 'Task deleted',
            toastDone: 'Marked as done', toastUndone: 'Marked as not done', toastCleared: 'Completed tasks deleted',
            toastSaved: 'Saved as a JSON file',
            toastLoaded: function(n){ return 'Loaded ' + n + ' tasks'; },
            toastLoadFail: 'Could not load — please check the JSON file',
            toastNotifyOn: 'Browser notifications enabled', toastNotifyDenied: 'Notifications were not allowed',
            markDone: 'Mark as done', markUndone: 'Mark as not done', editLabel: 'Edit', deleteLabel: 'Delete'
          }
        };
        function t() { return STR[lang]; }
        function displayTitle(task) {
          var enText = task.en || '';
          if (lang === 'en' && enText) return enText;
          return task.title;
        }
        function subTitle(task) {
          var enText = task.en || '';
          if (lang === 'en' && enText) return task.title === enText ? '' : task.title;
          return enText;
        }
        var seq = 0;
        function uid() { seq += 1; return 't' + Date.now().toString(36) + seq; }


        /* ---------- Browser storage (localStorage) ---------- */
        var STORAGE_KEY = 'taskManagerTasksV3';
        /* Clear the old storage keys: earlier versions stored sample
           tasks there, and this version must start with an empty list. */
        try { localStorage.removeItem('taskManagerTasksV1'); localStorage.removeItem('taskManagerTasksV2'); } catch (e) {}
        function cleanTask(x, created) {
          if (!x || typeof x.title !== 'string' || !x.title.trim()) return null;
          return {
            id: typeof x.id === 'string' && x.id ? x.id : uid(),
            title: x.title.slice(0, 80),
            en: typeof x.en === 'string' ? x.en.slice(0, 120) : '',
            memo: typeof x.memo === 'string' ? x.memo.slice(0, 300) : '',
            cat: ['学校', '勉強', '仕事', '生活', 'その他'].indexOf(x.cat) >= 0 ? x.cat : 'その他',
            pri: PRI[x.pri] ? x.pri : 'mid',
            due: isRealIso(x.due) ? x.due : '',
            reminder: ['0', '1', '3', '7', '30'].indexOf(String(x.reminder)) >= 0 ? String(x.reminder) : '',
            rtime: /^\d{2}:\d{2}$/.test(x.rtime || '') ? x.rtime : '09:00',
            repeat: ['daily', 'weekly', 'monthly', 'interval'].indexOf(x.repeat) >= 0 ? x.repeat : '',
            reptime: /^\d{2}:\d{2}$/.test(x.reptime || '') ? x.reptime : '09:00',
            intervalMin: [5, 10, 15, 20, 30, 60].indexOf(Number(x.intervalMin)) >= 0 ? Number(x.intervalMin) : 10,
            remindEvery: x.remindEvery !== false,
            istart: typeof x.istart === 'number' && x.istart > 0 ? x.istart : 0,
            done: !!x.done,
            created: typeof x.created === 'number' ? x.created : created
          };
        }
        function loadTasks() {
          try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            var arr = JSON.parse(raw);
            if (!Array.isArray(arr)) return null;
            var out = [];
            arr.forEach(function (x) {
              var c = cleanTask(x, Date.now() - out.length);
              if (c) out.push(c);
            });
            // A saved empty list is a real saved state — return it
            // as-is. No sample tasks are ever added automatically.
            return out;
          } catch (e) { return null; }
        }
        function saveTasks() {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) { /* storage unavailable */ }
        }

        /* ---------- State (saved in the browser with localStorage) ---------- */
        var tasks = loadTasks() || [];
        var editingId = null;
        var formPri = 'mid';
        var filter = { q: '', status: 'all', cat: 'all', pri: 'all', sort: 'due' };
        var pendingDeleteId = null;

        /* ---------- Elements ---------- */
        var form = $('taskForm'), fTitle = $('fTitle'), fMemo = $('fMemo'), fCat = $('fCat'), fDue = $('fDue'), fReminder = $('fReminder'), fRepeat = $('fRepeat');
        var fRemindHour = $('fRemindHour'), fRemindMinute = $('fRemindMinute');
        var fRepeatHour = $('fRepeatHour'), fRepeatMinute = $('fRepeatMinute');
        var fInterval = $('fInterval'), intervalField = $('intervalField'), repeatTimeRow = $('repeatTimeRow');
        var fRemindEvery = $('fRemindEvery'), remindEveryState = $('remindEveryState');
        var formRemindEvery = true;
        function setRemindEveryUI() {
          fRemindEvery.setAttribute('aria-checked', formRemindEvery ? 'true' : 'false');
          remindEveryState.textContent = formRemindEvery ? 'ON' : 'OFF';
        }
        fRemindEvery.addEventListener('click', function () { formRemindEvery = !formRemindEvery; setRemindEveryUI(); });
        /* Fill the reminder & repeat hour (0–23) and minute (0–59) dropdowns */
        (function fillTimeSelects() {
          var h = '', m = '', i;
          for (i = 0; i < 24; i++) h += '<option value="' + i + '">' + pad(i) + '</option>';
          for (i = 0; i < 60; i++) m += '<option value="' + i + '">' + pad(i) + '</option>';
          fRemindHour.innerHTML = h;
          fRemindMinute.innerHTML = m;
          fRemindHour.value = '9';
          fRemindMinute.value = '0';
          fRepeatHour.innerHTML = h;
          fRepeatMinute.innerHTML = m;
          fRepeatHour.value = '9';
          fRepeatMinute.value = '0';
        })();
        function formRemindTime() { return pad(Number(fRemindHour.value)) + ':' + pad(Number(fRemindMinute.value)); }
        function setRemindTime(rtime) {
          var parts = (rtime || '09:00').split(':');
          fRemindHour.value = String(Number(parts[0]) || 0);
          fRemindMinute.value = String(Number(parts[1]) || 0);
        }
        function formRepeatTime() { return pad(Number(fRepeatHour.value)) + ':' + pad(Number(fRepeatMinute.value)); }
        function setRepeatTime(reptime) {
          var parts = (reptime || '09:00').split(':');
          fRepeatHour.value = String(Number(parts[0]) || 0);
          fRepeatMinute.value = String(Number(parts[1]) || 0);
        }
        /* One repeat section: the clock-time (hour / minute) dropdowns show
           only for daily / weekly / monthly, and the interval (every X
           minutes) dropdown only for interval repeat. With repeat off,
           neither shows. */
        function updateRepeatFields() {
          var v = fRepeat.value;
          intervalField.hidden = v !== 'interval';
          repeatTimeRow.hidden = !(v === 'daily' || v === 'weekly' || v === 'monthly');
          setRegularUI();
        }
        fRepeat.addEventListener('change', updateRepeatFields);
        /* Quick "regular task" buttons (よくやるタスク): one tap sets the
           repeat below — no dropdown needed for daily / weekly / monthly.
           They stay in sync both ways with the repeat select. */
        var regBtns = document.querySelectorAll('[data-reg]');
        function setRegularUI() {
          var v = fRepeat.value;
          regBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-reg') === v ? 'true' : 'false');
          });
        }
        regBtns.forEach(function (b) {
          b.addEventListener('click', function () {
            fRepeat.value = b.getAttribute('data-reg');
            updateRepeatFields();
          });
        });
        var titleField = $('titleField'), formTitle = $('formTitle'), submitLabel = $('submitLabel');
        var cancelEditBtn = $('cancelEditBtn'), editingNote = $('editingNote');
        var listEl = $('taskList'), emptyBox = $('emptyBox'), showingText = $('showingText');
        var toastEl = $('toast'), toastText = $('toastText'), toastTimer = null;

        function showToast(msg) {
          toastText.textContent = msg;
          toastEl.classList.add('show');
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
        }

        /* ---------- Due label & reminders ---------- */
        function dueInfo(task) {
          if (!task.due) return null;
          var s = t();
          var diff = dayDiff(task.due);
          if (task.done) return { cls: 'due', text: s.dueDone(task.due) };
          if (diff < 0) return { cls: 'due overdue', text: s.dueOverdue(task.due, Math.abs(diff)) };
          if (diff === 0) return { cls: 'due today', text: s.dueToday(task.due) };
          if (diff === 1) return { cls: 'due soon', text: s.dueTomorrow(task.due) };
          return { cls: 'due', text: s.dueLeft(task.due, diff) };
        }
        function isOverdue(tk) { return !tk.done && tk.due && dayDiff(tk.due) < 0; }
        function reminderDays(task) { return task.reminder === '' || task.reminder == null ? null : Number(task.reminder); }
        /* Next due date for a repeating task: daily +1 day, weekly +7 days,
           monthly +1 month (clamped to the last day of the month). */
        function advanceDue(iso, repeat) {
          var base = iso ? new Date(iso + 'T00:00:00') : new Date(todayStr() + 'T00:00:00');
          if (repeat === 'daily') base.setDate(base.getDate() + 1);
          else if (repeat === 'weekly') base.setDate(base.getDate() + 7);
          else if (repeat === 'monthly') {
            var day = base.getDate();
            base.setDate(1);
            base.setMonth(base.getMonth() + 1);
            var lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
            base.setDate(Math.min(day, lastDay));
          }
          return isoOf(base);
        }
        /* The exact moment a reminder fires: due date minus the reminder
           days, at the task's reminder time (hour : minute). Works for due
           dates far ahead too — e.g. a task due in 1 month with a
           "1 month before" reminder fires about a month early, at the
           chosen hour and minute. */
        function remindDateTime(task) {
          var days = reminderDays(task);
          if (days === null || !task.due) return null;
          var d = new Date(task.due + 'T00:00:00');
          d.setDate(d.getDate() - days);
          var parts = (task.rtime || '09:00').split(':');
          d.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0, 0, 0);
          return d;
        }
        /* Interval repeat: the reminder fires every intervalMin minutes
           from when the task was created (istart), again and again until
           the task is completed — e.g. 10 minutes means a reminder at
           +0, +10, +20 ... minutes. Each fire stays "due now" for
           1 minute; between fires the panel shows the countdown. */
        function intervalInfo(task) {
          if (task.repeat !== 'interval' || task.done) return null;
          var mins = task.intervalMin || 10;
          var step = mins * 60000;
          var anchor = task.istart || (task.created > 1000000000 ? task.created : Date.now());
          var now = Date.now();
          var elapsed = Math.max(0, now - anchor);
          var cycle = Math.floor(elapsed / step);
          var lastFire = anchor + cycle * step;
          var nextFire = lastFire + step;
          /* Switch OFF ("remind every time" off): only the first
             reminder fires. Once that first 1-minute window has
             passed, no further reminders — not every X minutes. */
          if (task.remindEvery === false) {
            if (now - anchor >= 60000) return null;
            return { mins: mins, cycle: 0, dueNow: true, msUntil: nextFire - now, once: true };
          }
          return { mins: mins, cycle: cycle, dueNow: (now - lastFire) < 60000, msUntil: nextFire - now, once: false };
        }
        function reminderStatus(task) {
          var iv = intervalInfo(task);
          if (iv) return { days: null, diff: task.due ? dayDiff(task.due) : 0, dueNow: iv.dueNow, msUntil: iv.msUntil, rdt: null, interval: true, mins: iv.mins, cycle: iv.cycle, once: !!iv.once, minsLeft: Math.max(1, Math.ceil(iv.msUntil / 60000)) };
          var days = reminderDays(task);
          if (days === null || !task.due || task.done) return null;
          var diff = dayDiff(task.due); /* days until due */
          var rdt = remindDateTime(task);
          var msUntil = rdt - new Date(); /* ms until the reminder moment */
          return { days: days, diff: diff, dueNow: msUntil <= 0, msUntil: msUntil, rdt: rdt };
        }
        function byRemindTime(a, b) {
          var ra = remindDateTime(a), rb = remindDateTime(b);
          if (ra && rb) return ra - rb;
          if (ra) return -1;
          if (rb) return 1;
          /* Interval tasks have no fixed reminder datetime — order them
             by how soon the next interval fire is due. */
          var sa = reminderStatus(a), sb = reminderStatus(b);
          return ((sa && sa.msUntil) || 0) - ((sb && sb.msUntil) || 0);
        }
        function dueReminders() {
          return tasks.filter(function (tk) { var r = reminderStatus(tk); return r && r.dueNow; })
            .sort(byRemindTime);
        }
        function upcomingReminders() {
          return tasks.filter(function (tk) { var r = reminderStatus(tk); return r && !r.dueNow && r.msUntil <= 2 * 86400000; })
            .sort(byRemindTime);
        }
        var notifiedKeys = {};
        function maybeNotify() {
          try {
            if (!('Notification' in window) || Notification.permission !== 'granted') return;
            dueReminders().forEach(function (tk) {
              var rs = reminderStatus(tk);
              if (rs && rs.interval) {
                var ikey = tk.id + '|int|' + rs.cycle;
                if (notifiedKeys[ikey]) return;
                notifiedKeys[ikey] = true;
                new Notification(t().reminderTitle + ': ' + displayTitle(tk), { body: t().intervalNotifyBody(rs.mins) });
                return;
              }
              var key = tk.id + '|' + tk.due + '|' + tk.reminder + '|' + (tk.rtime || '09:00');
              if (notifiedKeys[key]) return;
              notifiedKeys[key] = true;
              new Notification(t().reminderTitle + ': ' + displayTitle(tk), { body: t().remindWhen(reminderDays(tk), dayDiff(tk.due)) + ' — ' + fmtDue(tk.due) + ' ' + (tk.rtime || '09:00') });
            });
          } catch (e) {}
        }
        function renderReminders() {
          var s = t();
          var due = dueReminders();
          var upcoming = upcomingReminders();
          var panel = $('reminderPanel');
          var body = $('reminderBody');
          $('reminderTitle').textContent = s.reminderTitle;
          var notifyBtn = $('notifyBtn');
          if (!('Notification' in window)) {
            $('notifyLabel').textContent = s.notifyUnsupported;
            notifyBtn.disabled = true; notifyBtn.style.opacity = '.6';
          } else if (Notification.permission === 'granted') {
            $('notifyLabel').textContent = s.notifyEnabled;
          } else {
            $('notifyLabel').textContent = s.notifyOn;
          }
          panel.classList.toggle('active', due.length > 0);
          $('reminderCount').textContent = due.length ? '· ' + due.length : '';
          if (!due.length && !upcoming.length) {
            body.innerHTML = '<p class="reminder-empty">' + esc(s.reminderNone) + '</p>';
            return;
          }
          function whenText(tk, r, isDue) {
            if (r.interval) return isDue ? s.reminderDueNow + ' · ' + (r.once ? s.intervalOnce(r.mins) : s.intervalEvery(r.mins)) : s.intervalNext(r.minsLeft);
            return (isDue ? s.reminderDueNow : s.reminderUpcoming) + ' · ' + s.remindWhen(r.days, r.diff) + ' · ' + (tk.rtime || '09:00');
          }
          var html = '<ul class="reminder-list">';
          due.forEach(function (tk) {
            var r = reminderStatus(tk);
            html += '<li><span class="r-when">' + esc(whenText(tk, r, true)) + '</span><span class="r-title">' + esc(displayTitle(tk)) + '</span></li>';
          });
          upcoming.forEach(function (tk) {
            var r = reminderStatus(tk);
            html += '<li><span class="r-when">' + esc(whenText(tk, r, false)) + '</span><span class="r-title">' + esc(displayTitle(tk)) + '</span></li>';
          });
          html += '</ul>';
          body.innerHTML = html;
        }

        /* ---------- Filtering & sorting ---------- */
        function visibleTasks() {
          var q = filter.q.trim().toLowerCase();
          var out = tasks.filter(function (tk) {
            if (filter.status === 'active' && tk.done) return false;
            if (filter.status === 'done' && !tk.done) return false;
            if (filter.cat !== 'all' && tk.cat !== filter.cat) return false;
            if (filter.pri !== 'all' && tk.pri !== filter.pri) return false;
            if (q && (tk.title + ' ' + tk.memo + ' ' + (tk.en || '')).toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
          out.sort(function (a, b) {
            if (filter.sort === 'due') {
              if (a.done !== b.done) return a.done ? 1 : -1;
              if (!a.due && !b.due) return b.created - a.created;
              if (!a.due) return 1;
              if (!b.due) return -1;
              if (a.due !== b.due) return a.due < b.due ? -1 : 1;
              return PRI[b.pri].w - PRI[a.pri].w;
            }
            if (filter.sort === 'pri') {
              if (a.done !== b.done) return a.done ? 1 : -1;
              if (PRI[a.pri].w !== PRI[b.pri].w) return PRI[b.pri].w - PRI[a.pri].w;
              if (!a.due && !b.due) return 0;
              if (!a.due) return 1;
              if (!b.due) return -1;
              return a.due < b.due ? -1 : 1;
            }
            if (filter.sort === 'new') return b.created - a.created;
            return a.title.localeCompare(b.title, 'ja');
          });
          return out;
        }

        /* ---------- Render ---------- */
        var CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
        var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
        var EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
        var TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></svg>';
        var INBOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z"/></svg>';

        var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
        var REPEAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
        function taskHTML(task) {
          var s = t();
          var due = dueInfo(task);
          var dueChip = due ? '<span class="chip ' + due.cls + '">' + CAL + esc(due.text) + '</span>' : '';
          var mainTitle = displayTitle(task);
          var sub = subTitle(task);
          var enLine = sub ? '<p class="task-en">' + esc(sub) + '</p>' : '';
          var memo = task.memo ? '<p class="task-memo">' + esc(task.memo) + '</p>' : '';
          var rStatus = reminderStatus(task);
          var remindChip = '';
          if (reminderDays(task) !== null && task.due) {
            remindChip = '<span class="chip remind' + (rStatus && rStatus.dueNow ? ' active' : '') + '">' + BELL + esc(s.remindChip(reminderDays(task), task.rtime)) + '</span>';
          }
          var repeatChip = task.repeat ? '<span class="chip repeat">' + REPEAT + esc(s.repeatChip(task.repeat, task.reptime, task.intervalMin, task.remindEvery)) + '</span>' : '';
          var priBanner = '<div class="pri-banner pri-' + task.pri + '"><span class="pb-sym" aria-hidden="true">' + esc(s.priSym(task.pri)) + '</span><span>' + esc(s.priBanner(task.pri)) + '</span></div>';
          return '' +
          '<article class="task pri-' + task.pri + (task.done ? ' done' : '') + '" data-id="' + task.id + '">' +
            '<button type="button" class="check-btn" data-act="toggle" aria-pressed="' + task.done + '" aria-label="' + (task.done ? esc(s.markUndone) : esc(s.markDone)) + '">' + CHECK + '</button>' +
            '<div class="task-main">' +
              priBanner +
              '<p class="task-title">' + esc(mainTitle) + '</p>' + enLine + memo +
              '<div class="task-meta">' +
                '<span class="chip">' + esc(s.catLabel(task.cat)) + '</span>' +
                '<span class="chip pri-' + task.pri + '">' + esc(s.priLabel(task.pri)) + '</span>' +
                dueChip + remindChip + repeatChip +
              '</div>' +
            '</div>' +
            '<div class="task-actions">' +
              '<button type="button" class="icon-btn" data-act="edit" aria-label="' + esc(s.editLabel) + '">' + EDIT + '</button>' +
              '<button type="button" class="icon-btn del" data-act="del" aria-label="' + esc(s.deleteLabel) + '">' + TRASH + '</button>' +
            '</div>' +
          '</article>';
        }

        function render() {
          saveTasks();
          var s = t();
          var total = tasks.length;
          var done = tasks.filter(function (x) { return x.done; }).length;
          var active = total - done;
          var overdue = tasks.filter(isOverdue).length;
          $('statTotal').textContent = total;
          $('statActive').textContent = active;
          $('statDone').textContent = done;
          $('statOverdue').textContent = overdue;
          $('cntAll').textContent = total;
          $('cntActive').textContent = active;
          $('cntDone').textContent = done;
          var pct = total ? Math.round(done / total * 100) : 0;
          $('progressPct').textContent = pct + '%';
          $('progressFill').style.width = pct + '%';
          $('progressSub').textContent = total ? s.progressDone(done, total, overdue) : s.progressEmpty;
          $('bulkRow').hidden = done === 0;
          renderReminders();

          var vis = visibleTasks();
          listEl.innerHTML = vis.map(taskHTML).join('');
          showingText.textContent = total ? s.showing(vis.length) : '';

          if (total === 0) {
            emptyBox.innerHTML = '<div class="empty">' + INBOX +
              '<h3>' + esc(s.emptyTitle) + '</h3>' +
              '<p>' + esc(s.emptyBody) + '</p></div>';
          } else if (vis.length === 0) {
            emptyBox.innerHTML = '<div class="empty">' + INBOX +
              '<h3>' + esc(s.noMatchTitle) + '</h3>' +
              '<p>' + esc(s.noMatchBody) + '</p>' +
              '<button type="button" class="btn" id="resetFilterBtn">' + esc(s.resetFilters) + '</button></div>';
            var rf = $('resetFilterBtn');
            if (rf) rf.addEventListener('click', resetFilters);
          } else {
            emptyBox.innerHTML = '';
          }
          maybeNotify();
        }

        function resetFilters() {
          filter = { q: '', status: 'all', cat: 'all', pri: 'all', sort: filter.sort };
          $('searchInput').value = '';
          $('catFilter').value = 'all';
          $('priFilter').value = 'all';
          document.querySelectorAll('.tab').forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-status') === 'all' ? 'true' : 'false');
          });
          render();
        }

        /* ---------- Priority segmented control ---------- */
        /* Only the priority buttons ([data-pri]) belong to this control.
           The "regular task" buttons share the .seg class but are wired
           separately via [data-reg]; matching them here would clear the
           chosen priority (data-pri is null on them) whenever one is
           tapped, and would clobber their pressed state on form reset. */
        var segBtns = document.querySelectorAll('.seg button[data-pri]');
        function setFormPri(p) {
          if (!PRI[p]) p = 'mid';
          formPri = p;
          segBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pri') === p ? 'true' : 'false'); });
        }
        segBtns.forEach(function (b) {
          b.addEventListener('click', function () { setFormPri(b.getAttribute('data-pri')); });
        });

        /* ---------- Dark mode switch ----------
           Simple idea: <html data-theme="dark"> changes the CSS
           variables, so the whole page becomes dark. The choice is
           saved in localStorage and read again on the next visit. */
        var THEME_KEY = 'taskManagerThemeV1';
        var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        function updateThemeUI() {
          var s = t();
          var btn = $('themeBtn');
          btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
          $('themeLabel').textContent = theme === 'dark' ? s.themeToLight : s.themeToDark;
        }
        function setTheme(next) {
          theme = next === 'dark' ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', theme);
          try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
          updateThemeUI();
        }
        $('themeBtn').addEventListener('click', function () {
          setTheme(theme === 'dark' ? 'light' : 'dark');
        });

        /* ---------- Language switch ---------- */
        function setSelectOptions(selectEl, labels, values) {
          if (!selectEl) return;
          var current = selectEl.value;
          for (var i = 0; i < selectEl.options.length && i < labels.length; i++) {
            selectEl.options[i].textContent = labels[i];
          }
          selectEl.value = current;
        }
        function applyLanguage() {
          var s = t();
          document.documentElement.lang = lang === 'en' ? 'en' : 'ja';
          document.title = s.brandTitle + ' — Web Application I';
          $('langJa').setAttribute('aria-pressed', lang === 'ja' ? 'true' : 'false');
          $('langEn').setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
          $('brandTitle').textContent = s.brandTitle;
          $('brandSub').textContent = s.brandSub;
          updateThemeUI();
          $('exportLabel').textContent = s.exportLabel;
          $('importLabel').textContent = s.importLabel;
          $('lblTotal').textContent = s.lblTotal;
          $('lblActive').textContent = s.lblActive;
          $('lblDone').textContent = s.lblDone;
          $('lblOverdue').textContent = s.lblOverdue;
          $('lblProgress').textContent = s.lblProgress;
          $('formSub').textContent = s.formSub;
          $('editingNoteText').textContent = s.editingNote;
          $('lblTitle').textContent = s.lblTitle;
          $('lblReq').textContent = s.lblReq;
          fTitle.placeholder = s.titlePlaceholder;
          $('titleErr').textContent = s.titleErr;
          $('lblMemo').textContent = s.lblMemo;
          fMemo.placeholder = s.memoPlaceholder;
          $('lblCat').textContent = s.lblCat;
          $('lblDue').textContent = s.lblDue;
          $('lblReminder').textContent = s.lblReminder;
          $('lblRemindHour').textContent = s.lblRemindHour;
          $('lblRemindMinute').textContent = s.lblRemindMinute;
          $('reminderHint').textContent = s.reminderHint;
          $('lblRegular').textContent = s.lblRegular;
          $('regularHint').textContent = s.regularHint;
          document.querySelectorAll('[data-reg-label]').forEach(function (el) {
            var k = el.getAttribute('data-reg-label');
            el.textContent = k === 'daily' ? s.regDaily : k === 'weekly' ? s.regWeekly : k === 'monthly' ? s.regMonthly : s.regNone;
          });
          $('lblRepeat').textContent = s.lblRepeat;
          $('repeatHint').textContent = s.repeatHint;
          $('lblRepeatHour').textContent = s.lblRepeatHour;
          $('lblRepeatMinute').textContent = s.lblRepeatMinute;
          $('lblInterval').textContent = s.lblInterval;
          $('intervalHint').textContent = s.intervalHint;
          $('lblRemindEvery').textContent = s.lblRemindEvery;
          $('remindEveryHint').textContent = s.remindEveryHint;
          $('lblPri').textContent = s.lblPri;
          document.querySelectorAll('[data-pri-label]').forEach(function (el) {
            var k = el.getAttribute('data-pri-label');
            el.textContent = k === 'high' ? s.priHigh : k === 'mid' ? s.priMid : s.priLow;
          });
          document.querySelectorAll('[data-pri-action]').forEach(function (el) {
            var k = el.getAttribute('data-pri-action');
            el.textContent = (k === 'high' ? '▲▲ ' : k === 'mid' ? '▲ ' : '▼ ') + (k === 'high' ? s.priHighAction : k === 'mid' ? s.priMidAction : s.priLowAction);
          });
          document.querySelectorAll('[data-pl-label],[data-pg-label]').forEach(function (el) {
            var k = el.getAttribute('data-pl-label') || el.getAttribute('data-pg-label');
            el.textContent = k === 'high' ? s.plHigh : k === 'mid' ? s.plMid : s.plLow;
          });
          document.querySelectorAll('[data-pl-desc],[data-pg-desc]').forEach(function (el) {
            var k = el.getAttribute('data-pl-desc') || el.getAttribute('data-pg-desc');
            el.textContent = k === 'high' ? s.plHighDesc : k === 'mid' ? s.plMidDesc : s.plLowDesc;
          });
          document.querySelectorAll('[data-tab]').forEach(function (el) {
            var k = el.getAttribute('data-tab');
            el.textContent = k === 'all' ? s.tabAll : k === 'active' ? s.tabActive : s.tabDone;
          });
          $('searchInput').placeholder = s.searchPh;
          $('listTitle').textContent = s.listTitle;
          $('clearDoneLabel').textContent = s.clearDone;
          $('deleteTitle').textContent = s.deleteTitle;
          $('deleteOk').textContent = s.deleteOk;
          $('deleteCancel').textContent = s.cancel;
          $('clearTitle').textContent = s.clearTitle;
          $('clearOk').textContent = s.clearOk;
          $('clearCancel').textContent = s.cancel;
          cancelEditBtn.textContent = s.cancel;
          formTitle.textContent = editingId ? s.formEdit : s.formNew;
          submitLabel.textContent = editingId ? s.update : s.add;
          /* Selects: category options keep Japanese values, only labels change */
          var catLabels = lang === 'en' ? ['School', 'Study', 'Work', 'Life', 'Other'] : ['学校', '勉強', '仕事', '生活', 'その他'];
          setSelectOptions(fCat, catLabels);
          var remValues = ['', '0', '1', '3', '7', '30'];
          setSelectOptions(fReminder, s.remOpts);
          setSelectOptions(fRepeat, s.repOpts);
          setSelectOptions(fInterval, s.intervalOpts);
          var catFilterLabels = lang === 'en' ? ['Category: All', 'School', 'Study', 'Work', 'Life', 'Other'] : ['カテゴリ：すべて', '学校', '勉強', '仕事', '生活', 'その他'];
          setSelectOptions($('catFilter'), catFilterLabels);
          var priLabels = lang === 'en' ? ['Priority: All', '▲▲ High · Do first', '▲ Medium · Normal', '▼ Low · Can wait'] : ['優先度：すべて', '▲▲ 高 · 最初にやる', '▲ 中 · ふつう', '▼ 低 · あとでOK'];
          setSelectOptions($('priFilter'), priLabels);
          var sortLabels = [s.sortDue, s.sortPri, s.sortNew, s.sortTitle];
          setSelectOptions($('sortSelect'), sortLabels);
          try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
        }
        function setLang(newLang) {
          if (newLang === lang) { applyLanguage(); return; }
          lang = newLang;
          applyLanguage();
          render();
        }
        $('langJa').addEventListener('click', function () { setLang('ja'); });
        $('langEn').addEventListener('click', function () { setLang('en'); });
        $('notifyBtn').addEventListener('click', function () {
          if (!('Notification' in window)) { showToast(t().notifyUnsupported); return; }
          if (Notification.permission === 'granted') { maybeNotify(); showToast(t().notifyEnabled); return; }
          Notification.requestPermission().then(function (perm) {
            if (perm === 'granted') { showToast(t().toastNotifyOn); render(); }
            else { showToast(t().toastNotifyDenied); }
          });
        });

        /* ---------- Form: add / update ---------- */
        function resetForm() {
          editingId = null;
          form.reset();
          fDue.value = todayStr();
          if (fReminder) fReminder.value = '';
          setRemindTime('09:00');
          if (fRepeat) fRepeat.value = '';
          setRepeatTime('09:00');
          fInterval.value = '10';
          formRemindEvery = true;
          setRemindEveryUI();
          updateRepeatFields();
          setFormPri('mid');
          titleField.classList.remove('invalid');
          formTitle.textContent = t().formNew;
          submitLabel.textContent = t().add;
          cancelEditBtn.hidden = true;
          editingNote.classList.remove('show');
        }
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var title = fTitle.value.trim();
          if (!title) {
            titleField.classList.add('invalid');
            fTitle.focus();
            return;
          }
          titleField.classList.remove('invalid');
          if (editingId) {
            for (var i = 0; i < tasks.length; i++) {
              if (tasks[i].id === editingId) {
                tasks[i].title = title;
                tasks[i].memo = fMemo.value.trim();
                tasks[i].cat = fCat.value;
                tasks[i].pri = formPri;
                tasks[i].due = fDue.value || '';
                tasks[i].reminder = fReminder.value || '';
                tasks[i].rtime = formRemindTime();
                var prevRepeat = tasks[i].repeat, prevInterval = tasks[i].intervalMin, prevEvery = tasks[i].remindEvery !== false;
                tasks[i].repeat = fRepeat.value || '';
                tasks[i].reptime = formRepeatTime();
                tasks[i].intervalMin = Number(fInterval.value) || 10;
                tasks[i].remindEvery = formRemindEvery;
                /* Restart the interval clock whenever the task becomes an
                   interval task, the minutes change, or the every-time
                   switch flips — otherwise the anchor stays at the old
                   creation time and the reminders fire on a stale cycle
                   (or never, in remind-once mode). */
                if (tasks[i].repeat === 'interval' && (prevRepeat !== 'interval' || prevInterval !== tasks[i].intervalMin || prevEvery !== formRemindEvery || !tasks[i].istart)) tasks[i].istart = Date.now();
                break;
              }
            }
            showToast(t().toastUpdated);
          } else {
            tasks.unshift({
              id: uid(), title: title, memo: fMemo.value.trim(), cat: fCat.value,
              pri: formPri, due: fDue.value || '', reminder: fReminder.value || '', rtime: formRemindTime(), repeat: fRepeat.value || '', reptime: formRepeatTime(), intervalMin: Number(fInterval.value) || 10, remindEvery: formRemindEvery, istart: Date.now(), done: false, created: Date.now()
            });
            showToast(t().toastAdded);
          }
          resetForm();
          render();
        });
        fTitle.addEventListener('input', function () { titleField.classList.remove('invalid'); });
        cancelEditBtn.addEventListener('click', function () { resetForm(); fTitle.focus(); });

        function startEdit(id) {
          var task = null;
          tasks.forEach(function (x) { if (x.id === id) task = x; });
          if (!task) return;
          editingId = id;
          fTitle.value = task.title;
          fMemo.value = task.memo;
          fCat.value = task.cat;
          fDue.value = task.due || '';
          if (fReminder) fReminder.value = task.reminder || '';
          setRemindTime(task.rtime);
          if (fRepeat) fRepeat.value = task.repeat || '';
          setRepeatTime(task.reptime);
          fInterval.value = String(task.intervalMin || 10);
          formRemindEvery = task.remindEvery !== false;
          setRemindEveryUI();
          updateRepeatFields();
          setFormPri(task.pri);
          titleField.classList.remove('invalid');
          formTitle.textContent = t().formEdit;
          submitLabel.textContent = t().update;
          cancelEditBtn.hidden = false;
          editingNote.classList.add('show');
          document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(function () { fTitle.focus(); }, 250);
        }

        /* ---------- List actions (event delegation) ---------- */
        listEl.addEventListener('click', function (e) {
          var btn = e.target.closest('button[data-act]');
          if (!btn) return;
          var card = e.target.closest('.task');
          var id = card ? card.getAttribute('data-id') : null;
          var act = btn.getAttribute('data-act');
          if (act === 'toggle') {
            var target = null;
            tasks.forEach(function (tk) { if (tk.id === id) target = tk; });
            if (target) {
              target.done = !target.done;
              if (target.done && target.repeat && target.repeat !== 'interval') {
                tasks.unshift({
                  id: uid(), title: target.title, en: target.en || '', memo: target.memo, cat: target.cat,
                  pri: target.pri, due: advanceDue(target.due, target.repeat), reminder: target.reminder || '', rtime: target.rtime || '09:00',
                  repeat: target.repeat, reptime: target.reptime || '09:00', intervalMin: target.intervalMin || 10, remindEvery: target.remindEvery !== false, istart: Date.now(), done: false, created: Date.now()
                });
                showToast(t().toastNext);
              } else {
                showToast(target.done ? t().toastDone : t().toastUndone);
              }
            }
            render();
          } else if (act === 'edit') {
            startEdit(id);
          } else if (act === 'del') {
            pendingDeleteId = id;
            var task2 = null;
            tasks.forEach(function (x) { if (x.id === id) task2 = x; });
            $('deleteTarget').textContent = task2 ? t().deleteMsg(displayTitle(task2)) : '';
            $('deleteOverlay').classList.add('open');
          }
        });

        /* ---------- Delete modal ---------- */
        function closeOverlay(id) { $(id).classList.remove('open'); }
        $('deleteCancel').addEventListener('click', function () { closeOverlay('deleteOverlay'); pendingDeleteId = null; });
        $('deleteOk').addEventListener('click', function () {
          tasks = tasks.filter(function (tk) { return tk.id !== pendingDeleteId; });
          if (editingId === pendingDeleteId) resetForm();
          pendingDeleteId = null;
          closeOverlay('deleteOverlay');
          render();
          showToast(t().toastDeleted);
        });
        $('deleteOverlay').addEventListener('click', function (e) { if (e.target === this) { closeOverlay('deleteOverlay'); pendingDeleteId = null; } });

        /* ---------- Clear completed ---------- */
        $('clearDoneBtn').addEventListener('click', function () {
          var n = tasks.filter(function (tk) { return tk.done; }).length;
          $('clearTarget').textContent = t().clearMsg(n);
          $('clearOverlay').classList.add('open');
        });
        $('clearCancel').addEventListener('click', function () { closeOverlay('clearOverlay'); });
        $('clearOk').addEventListener('click', function () {
          var editingWasCleared = false;
          if (editingId) tasks.forEach(function (tk) { if (tk.id === editingId && tk.done) editingWasCleared = true; });
          tasks = tasks.filter(function (tk) { return !tk.done; });
          if (editingWasCleared) resetForm();
          closeOverlay('clearOverlay');
          render();
          showToast(t().toastCleared);
        });
        $('clearOverlay').addEventListener('click', function (e) { if (e.target === this) closeOverlay('clearOverlay'); });

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { closeOverlay('deleteOverlay'); closeOverlay('clearOverlay'); pendingDeleteId = null; }
        });

        /* ---------- Search / filters / sort ---------- */
        $('searchInput').addEventListener('input', function () { filter.q = this.value; render(); });
        document.querySelectorAll('.tab').forEach(function (b) {
          b.addEventListener('click', function () {
            filter.status = b.getAttribute('data-status');
            document.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            render();
          });
        });
        $('catFilter').addEventListener('change', function () { filter.cat = this.value; render(); });
        $('priFilter').addEventListener('change', function () { filter.pri = this.value; render(); });
        $('sortSelect').addEventListener('change', function () { filter.sort = this.value; render(); });

        /* ---------- Export / Import JSON ---------- */
        $('exportBtn').addEventListener('click', function () {
          var data = tasks.map(function (tk) {
            return { title: tk.title, en: tk.en || '', memo: tk.memo, cat: tk.cat, pri: tk.pri, due: tk.due, reminder: tk.reminder || '', rtime: tk.rtime || '09:00', repeat: tk.repeat || '', reptime: tk.reptime || '09:00', intervalMin: tk.intervalMin || 10, remindEvery: tk.remindEvery !== false, istart: tk.istart || 0, done: tk.done };
          });
          var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'tasks-backup.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          showToast(t().toastSaved);
        });
        $('importBtn').addEventListener('click', function () { $('importFile').click(); });
        $('importFile').addEventListener('change', function () {
          var file = this.files && this.files[0];
          this.value = '';
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var arr = JSON.parse(String(reader.result));
              if (!Array.isArray(arr)) throw new Error('not array');
              var clean = [];
              arr.forEach(function (x) {
                if (!x || typeof x.title !== 'string' || !x.title.trim()) return;
                clean.push({
                  id: uid(),
                  title: x.title.slice(0, 80),
                  en: typeof x.en === 'string' ? x.en.slice(0, 120) : '',
                  memo: typeof x.memo === 'string' ? x.memo.slice(0, 300) : '',
                  cat: ['学校', '勉強', '仕事', '生活', 'その他'].indexOf(x.cat) >= 0 ? x.cat : 'その他',
                  pri: PRI[x.pri] ? x.pri : 'mid',
                  due: isRealIso(x.due) ? x.due : '',
                  reminder: ['0', '1', '3', '7', '30'].indexOf(String(x.reminder)) >= 0 ? String(x.reminder) : '',
                  rtime: /^\d{2}:\d{2}$/.test(x.rtime || '') ? x.rtime : '09:00',
                  repeat: ['daily', 'weekly', 'monthly', 'interval'].indexOf(x.repeat) >= 0 ? x.repeat : '',
                  reptime: /^\d{2}:\d{2}$/.test(x.reptime || '') ? x.reptime : '09:00',
                  intervalMin: [5, 10, 15, 20, 30, 60].indexOf(Number(x.intervalMin)) >= 0 ? Number(x.intervalMin) : 10,
                  remindEvery: x.remindEvery !== false,
                  istart: typeof x.istart === 'number' && x.istart > 0 ? x.istart : Date.now(),
                  done: !!x.done,
                  created: Date.now() - clean.length
                });
              });
              if (!clean.length) throw new Error('no tasks');
              tasks = clean;
              resetForm();
              resetFilters();
              showToast(t().toastLoaded(clean.length));
            } catch (err) {
              showToast(t().toastLoadFail);
            }
          };
          reader.readAsText(file);
        });

        /* ---------- Init ---------- */
        fDue.value = todayStr();
        setFormPri('mid');
        setRemindEveryUI();
        applyLanguage();
        updateRepeatFields();
        render();
        /* Re-check every 20 seconds so interval reminders (every X
           minutes) fire on time and the countdown stays fresh. */
        setInterval(function () { renderReminders(); maybeNotify(); }, 20000);
      })();
    