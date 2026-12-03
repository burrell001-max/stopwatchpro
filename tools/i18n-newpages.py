#!/usr/bin/env python3
"""Generate the five new tool pages, the four blog posts and the blog index.

The pages are built from the site's own templates so every existing style,
script, footer rule and language hook is preserved:

  tally-counter.html            -> the five new tool pages
  guide-pomodoro-technique.html -> blog.html and the four blog posts

Only the head metadata, JSON-LD, main content, intro and info-block of a tool
page are replaced; the blog pages get their <main> replaced. The script is
idempotent: running it again rewrites the same files with the same content.

It also wires the new URLs into the shared footer of every page, adds the Blog
link to the header/footer nav, and regenerates sitemap.xml.

Run from the repository root:

    python tools/i18n-newpages.py
"""

import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TODAY = '2026-12-01'
SITE = 'https://stopwatchpro.xyz/'

LANGS = [
    ('en', 'English'), ('es', 'Español'), ('fr', 'Français'), ('de', 'Deutsch'),
    ('pt', 'Português'), ('it', 'Italiano'), ('nl', 'Nederlands'),
    ('ja', '日本語'), ('ko', '한국어'), ('ar', 'العربية'),
]

SKIP_PAGES = {
    'countdown.html', 'googled689e5fb78af45db.html',
    'index-content-section.html', 'index-content-snippet.html',
    'index-head-changes.html', 'index-head-snippet.html',
    'countdown-timer-changes.html', 'stopwatch-changes.html',
}

TOOLS = [
    'stopwatch.html', 'countdown-timer.html', 'splits.html', 'lap-timer.html',
    'interval-timer.html', 'pomodoro-timer.html', 'exam-timer.html', 'clock.html',
    'alarm.html', 'metronome.html', 'chess-clock.html', 'tally-counter.html',
    'speech-timer.html', 'reaction-time-test.html', 'work-hours-calculator.html',
    'date-countdown.html', 'breathing-timer.html',
]

TOOL_LABELS = {
    'stopwatch.html': 'Stopwatch', 'countdown-timer.html': 'Countdown Timer',
    'splits.html': 'Split Timer', 'lap-timer.html': 'Lap Timer',
    'interval-timer.html': 'Interval Timer', 'pomodoro-timer.html': 'Pomodoro Timer',
    'exam-timer.html': 'Exam Timer', 'clock.html': 'Digital Clock',
    'alarm.html': 'Alarm Clock', 'metronome.html': 'Metronome',
    'chess-clock.html': 'Chess Clock', 'tally-counter.html': 'Tally Counter',
    'speech-timer.html': 'Speech Timer', 'reaction-time-test.html': 'Reaction Test',
    'work-hours-calculator.html': 'Work Hours Calculator',
    'date-countdown.html': 'Date Countdown', 'breathing-timer.html': 'Breathing Timer',
}

SOCIAL = '''  <nav class="footer-social" aria-label="StopwatchPro on social media" style="margin-top:12px;">
    <a href="https://www.facebook.com/AmazeCentral1" target="_blank" rel="noopener noreferrer" aria-label="StopwatchPro on Facebook (opens in a new tab)">Facebook</a>
    <a href="https://www.pinterest.com/FashionTrendsforward/" target="_blank" rel="noopener noreferrer" aria-label="StopwatchPro on Pinterest (opens in a new tab)">Pinterest</a>
    <a href="https://www.instagram.com/amazing_top_deals/" target="_blank" rel="noopener noreferrer" aria-label="StopwatchPro on Instagram (opens in a new tab)">Instagram</a>
  </nav>'''

ACCENTS = {
    'speech': '#b02a5b', 'reaction': '#d97706', 'hours': '#2f7d5b',
    'datecount': '#0f6fb5', 'breathe': '#4c6ef5',
}

FIELD_CSS = (
    '.field > span{display:block;text-align:left;font-size:.68rem;text-transform:uppercase;'
    'letter-spacing:.08em;color:var(--muted);font-weight:700;}\n'
)


# ─────────────────────────────────────────────────────────────
# Content
# ─────────────────────────────────────────────────────────────

def faq_pairs(items):
    return [{'q': q, 'a': a} for q, a in items]


SPEECH_INFO = [
    ('h2', 'What a speech timer does'),
    ('p', 'A speech timer shows you how much of your speaking time is left without asking you to read '
          'small digits mid-sentence. This one uses three lights, the same way a lectern timer does: '
          'green while you have room, amber when you are close to the end, and red once your time is up. '
          'After the red light the display counts your overtime in minutes and seconds, so you know exactly '
          'how far past the limit you have gone.'),
    ('h2', 'How to use the speech timer'),
    ('ol', [
        'Enter your speaking time in minutes. Five minutes suits a club speech, 15 or 20 a conference talk, '
        'and one or two a short toast.',
        'Set the amber warning: how many minutes before the end the light should change. One minute is '
        'usual for a five-minute talk, three to five for a longer session.',
        'Press Start and put the screen where you can see it with a glance — a lectern, a second monitor or '
        'a phone propped beside your notes.',
        'Press Pause if you are interrupted and Resume when you carry on. The timer recalculates from the '
        'clock, so a slow tab does not make it lose time.',
        'Press Reset to return to your full speaking time for the next run.',
    ]),
    ('h2', 'Reading the lights'),
    ('ul', [
        '<strong>Green:</strong> you are inside your time. Keep going.',
        '<strong>Amber:</strong> the warning margin has been reached. Finish the point you are making and '
        'move to your closing line.',
        '<strong>Red:</strong> your time is up. The display switches to a plus sign and counts overtime, so '
        'you can decide whether to stop or wrap up in a sentence.',
    ]),
    ('h2', 'Why a colour beats a number'),
    ('p', 'Reading a clock face while talking takes attention away from your audience. A colour needs one '
          'glance and no interpretation, which is why debating societies, speech clubs and competition '
          'rooms have used light systems for decades. The digits are still there when you want precision; '
          'the light is there for the moments when you cannot look properly.'),
    ('h3', 'Club speeches and competitions'),
    ('p', 'A typical club speech runs five to seven minutes with a warning at five and a hard stop at seven. '
          'Set the speaking time to seven minutes and the amber warning to two, and you will see green for '
          'the first five minutes, amber for the last two, and red when the extra time begins.'),
    ('h3', 'Conference talks and classroom presentations'),
    ('p', 'For a 20-minute talk, set 20 minutes and a warning of four. The amber light gives you enough room '
          'to land a conclusion instead of being cut off mid-slide. If you share your screen, full screen '
          'mode makes the light readable from the back of a room.'),
    ('h2', 'Tips for staying on time'),
    ('ul', [
        'Rehearse once with the timer before the real thing. Most overruns are discovered only in rehearsal.',
        'Mark two points in your notes: one where the amber light should find you, and one for the red.',
        'If you run into red, skip optional material rather than speeding up. Rushed speaking is harder to '
        'follow than a shortened talk.',
        'Keep the timer visible but not distracting. A screen behind the audience works better than one you '
        'have to turn to read.',
    ]),
    ('h2', 'Frequently Asked Questions'),
]

SPEECH_FAQ = [
    ('Does the timer stop at zero?',
     'No. When the speaking time runs out the light turns red and the display counts overtime with a plus '
     'sign, so you can see how far past the limit you are.'),
    ('Can I change the amber warning?',
     'Yes. The warning can be set from zero to 30 minutes before the end, which covers a short toast as '
     'well as a long workshop session.'),
    ('Does it work on a phone?',
     'Yes. The page is responsive and the full screen button makes the lights large enough to read from a '
     'lectern or across a classroom.'),
    ('Is my speaking time saved?',
     'Your speaking time and warning are stored in your browser only, so they are ready the next time you '
     'open the page on the same device.'),
]

REACTION_INFO = [
    ('h2', 'What the reaction test measures'),
    ('p', 'The test measures simple visual reaction time: the delay between a change on screen and your '
          'click. You press Start, the panel waits for an unpredictable moment, turns green, and records '
          'the milliseconds until you click. Five trials are collected so a single lucky or unlucky attempt '
          'does not define your result.'),
    ('p', 'The number includes your screen, your mouse or finger and the browser, so treat it as your own '
          'baseline rather than a world record. Comparing runs on the same device is the useful part.'),
    ('h2', 'How to use it'),
    ('ol', [
        'Press Start. The panel shows a waiting message.',
        'Do not click yet — the delay is random, between roughly one and a half and four and a half seconds.',
        'When the panel turns green, click or tap it as fast as you can.',
        'The trial is logged and the next wait begins automatically. After five trials the set ends.',
        'Press Reset to clear the results, or Start to run another set.',
    ]),
    ('h2', 'Reading your results'),
    ('p', 'The three figures under the panel are your most recent trial, your best trial in the set, and the '
          'average of the set. These bands are rough guides for simple visual reaction tests, not medical '
          'measurements:'),
    ('table', ([['Time', 'What it usually means'],
                ['Under 200 ms', 'Very fast — check that you are reacting and not guessing the moment'],
                ['200–250 ms', 'Fast for a visual test on a normal display'],
                ['250–300 ms', 'Around the middle of typical results'],
                ['Over 300 ms', 'Slower end — often fatigue, an unfamiliar device or a busy screen']])),
    ('h2', 'Making the test fair'),
    ('ul', [
        'Use the same device and the same mouse or trackpad across runs.',
        'Sit at a comfortable distance and keep the panel in the same place.',
        'Do not try to predict the green. Anticipation shows up as an implausibly fast time and a red '
        'too-soon warning.',
        'Test when you are rested. Reaction time is one of the first things to suffer when you are tired.',
        'Judge the average of five rather than a single click.',
    ]),
    ('h2', 'What affects reaction time'),
    ('p', 'Sleep, caffeine, distraction and age all move reaction time, and so does hardware: a slow display '
          'or a wireless mouse adds delay that has nothing to do with you. If you are checking whether a new '
          'monitor or mouse feels laggy, run a set with each and compare averages rather than guessing.'),
    ('h2', 'Ways to use it'),
    ('ul', [
        'Warm up before a sport that depends on a fast start.',
        'Check a new screen or input device for obvious lag.',
        'Run a short break game in a classroom or workshop.',
        'Track your own baseline across a week and see how sleep changes it.',
    ]),
    ('h2', 'Frequently Asked Questions'),
]

REACTION_FAQ = [
    ('Why did the panel go red before green?',
     'That is the too-soon warning. Clicking while the panel is still waiting restarts the delay, so an '
     'early guess cannot be recorded as a fast reaction.'),
    ('Does the test save my scores?',
     'No. Results live in the page for the current set only. Note them down if you want to compare across '
     'days, then press Reset for a clean run.'),
    ('How accurate is the measurement?',
     'The timer uses the browser high-resolution clock, which reads to a fraction of a millisecond. Your '
     'real reaction includes the display and input delay, which the page cannot remove.'),
    ('Can I run more than five trials?',
     'Yes. Press Start again after a set finishes. Each set is averaged separately so the figures stay '
     'meaningful.'),
]

HOURS_INFO = [
    ('h2', 'What the work hours calculator does'),
    ('p', 'Enter the time you started, the time you finished and any unpaid break, and the calculator returns '
          'the length of the shift in hours and minutes, the same figure in decimal hours for payroll, and '
          'an optional pay estimate based on an hourly rate. Everything is calculated in your browser; no '
          'times are sent anywhere.'),
    ('h2', 'How to use it'),
    ('ol', [
        'Choose your start time. The field uses your device time picker.',
        'Choose your end time. If the end is earlier than the start, the calculator treats the shift as '
        'crossing midnight.',
        'Enter your unpaid break in minutes. Use zero if the break is paid or you did not take one.',
        'Optionally enter an hourly rate to see estimated pay for the shift.',
        'Press Calculate, or change any field, and the results update.',
    ]),
    ('h2', 'Decimal hours for timesheets'),
    ('p', 'Payroll systems usually want hours as a decimal rather than hours and minutes, which is where most '
          'manual errors happen. These are the common conversions:'),
    ('table', ([['Hours and minutes', 'Decimal hours'],
                ['7 h 15 m', '7.25'],
                ['7 h 30 m', '7.50'],
                ['7 h 45 m', '7.75'],
                ['8 h 00 m', '8.00'],
                ['8 h 20 m', '8.33'],
                ['8 h 45 m', '8.75']])),
    ('h2', 'Breaks, overtime and rounding'),
    ('p', 'The calculator subtracts exactly the break you enter. It does not apply overtime multipliers, '
          'policy rounding or unpaid meal rules, because those differ by employer and country. Use it to get '
          'the raw shift length, then apply your own rules for premiums and rounding.'),
    ('h2', 'Overnight and split shifts'),
    ('p', 'A shift that starts at 22:00 and ends at 06:00 is counted as eight hours, not minus sixteen. '
          'For split shifts, calculate each block separately and add the decimal hours together.'),
    ('h2', 'Frequently Asked Questions'),
]

HOURS_FAQ = [
    ('Does the calculator handle overnight shifts?',
     'Yes. When the end time is earlier than the start time, 24 hours are added before the break is '
     'subtracted, so a 22:00 to 06:00 shift is eight hours.'),
    ('Are breaks deducted automatically?',
     'Only the break you type in. If your break is paid, leave it at zero; if you took two breaks, add '
     'their minutes together.'),
    ('How is estimated pay worked out?',
     'Decimal hours multiplied by the hourly rate you enter. It ignores overtime rates, tax, deductions '
     'and currency, so treat it as a quick estimate rather than a payslip.'),
    ('Is my shift data stored?',
     'Your last entries are kept in your browser so the fields are filled next time. Nothing is uploaded '
     'and no account is needed.'),
]

DATECOUNT_INFO = [
    ('h2', 'What the date countdown does'),
    ('p', 'A date countdown answers a single question precisely: how long is left until a chosen date and '
          'time, or how long has passed since it. The result is broken into days, hours, minutes and '
          'seconds and updates every second, which makes it useful for deadlines, launches, exams, trips '
          'and personal milestones.'),
    ('h2', 'How to use it'),
    ('ol', [
        'Pick the target date with the date field.',
        'Add a time if the exact hour matters. If you leave it blank the countdown targets midnight at the '
        'start of that day.',
        'Press Set countdown. The four figures below the controls start updating immediately.',
        'Press Clear to remove the target and go back to an empty display.',
    ]),
    ('h2', 'Counting up as well as down'),
    ('p', 'When the target date has passed, the same figures keep counting and the label changes to show '
          'that you are looking at time since the date. That makes it a straightforward anniversary or '
          '“days since” counter as well as a countdown.'),
    ('h2', 'Time zones and shared deadlines'),
    ('p', 'The countdown uses your device clock and your local time zone. If you are coordinating with '
          'people elsewhere, agree the deadline in a single zone — UTC is the usual choice — and convert it '
          'to local time before entering it. Two people in different zones entering “midnight” will '
          'otherwise be counting to different moments.'),
    ('h2', 'Keeping the countdown accurate'),
    ('p', 'The figures are recalculated from the current clock time on every tick rather than by subtracting '
          'one second at a time. That means a background tab, a sleeping laptop or a slow moment cannot make '
          'the countdown drift: when the page is visible again it shows the correct remaining time.'),
    ('h2', 'Ideas for using a date countdown'),
    ('ul', [
        'Exam or dissertation deadline on the wall of a study space.',
        'Product launch or event date on a team screen.',
        'Holiday, wedding or race day on a personal dashboard.',
        'A “days since” counter for a habit, a streak or a project start.',
        'A retirement or countdown-to-Friday joke for an office monitor.',
    ]),
    ('h2', 'Frequently Asked Questions'),
]

DATECOUNT_FAQ = [
    ('Does the countdown keep running if I close the page?',
     'The target date is saved in your browser, so reopening the page restores the countdown and shows the '
     'correct remaining time based on the current clock.'),
    ('Can I count up instead of down?',
     'Yes. If the date you set is in the past, the same figures show the time elapsed since then.'),
    ('Which time zone is used?',
     'Your own device time zone. For shared deadlines, agree a single zone such as UTC and convert it '
     'before entering the date.'),
    ('Does it handle leap years and month lengths?',
     'The browser date object does the arithmetic, so month lengths and leap days are handled for you.'),
]

BREATHE_INFO = [
    ('h2', 'What a breathing timer is for'),
    ('p', 'A breathing pacer gives your breath a rhythm to follow, so you do not have to count in your head. '
          'The circle expands while you breathe in, holds, and settles while you breathe out. Following a '
          'steady pace is easier than trying to remember whether you are on a four-count or a six-count, '
          'and it keeps a session consistent from the first cycle to the last.'),
    ('h2', 'How to use the breathing timer'),
    ('ol', [
        'Sit comfortably and let your shoulders drop. The timer is a pacer, not a target to force.',
        'Press Start breathing. The circle and the phase label show what to do next.',
        'Breathe in through your nose as the circle grows, hold gently, and breathe out as it settles.',
        'Watch the cycle counter if you want a fixed number of rounds; there is no timer limit.',
        'Press Pause to stop the pace, or Reset to return to the first inhale.',
    ]),
    ('h2', 'Paces worth trying'),
    ('ul', [
        '<strong>Box breathing, 4-4-4-4:</strong> equal inhale, hold, exhale and hold. A steady, neutral '
        'pattern that is easy to learn.',
        '<strong>4-7-8:</strong> a longer exhale than inhale, often used to settle before sleep. Set inhale '
        '4, hold 7, exhale 8 and hold out 0.',
        '<strong>5-0-5-0:</strong> simple continuous breathing with no holds, good for a first session or '
        'for use while walking.',
        '<strong>Longer holds:</strong> some people prefer 6-6-6-6 once the four-count feels automatic.',
    ]),
    ('h2', 'Getting the most from a session'),
    ('p', 'Two to five minutes is enough to notice a change. Keep the breath quiet and unforced: if you hear '
          'yourself gasping at the end of an inhale, the pace is too fast for you today. Lower the phase '
          'length rather than pushing through. Sitting upright with your feet flat makes full breaths easier '
          'than slouching.'),
    ('h2', 'A note on safety'),
    ('p', 'Breathing exercises are generally gentle, but stop if you feel dizzy, light-headed or short of '
          'breath, and return to your normal breathing. Do not practise breath holds in water, while driving '
          'or anywhere a lapse in attention would be unsafe. This page is a timing tool, not medical advice; '
          'if you have a respiratory or cardiac condition, ask a clinician before trying extended holds.'),
    ('h2', 'Frequently Asked Questions'),
]

BREATHE_FAQ = [
    ('Can I change the length of each phase?',
     'Yes. Inhale, hold in, exhale and hold out each have their own field from one to twenty seconds, and '
     'zero removes a hold entirely.'),
    ('Should I breathe through my nose or my mouth?',
     'A slow nasal inhale and an easy exhale work for most people. Choose whatever feels comfortable and '
     'keeps the breath quiet.'),
    ('Why does the circle stop growing during the hold?',
     'The circle only moves during inhale and exhale, so the hold is still. The phase label and the count '
     'inside the circle tell you how much of the hold is left.'),
    ('Is my pace saved?',
     'Yes. Your four phase lengths are stored in your browser and restored the next time you open the page.'),
]


def tool_spec():
    return [
        {
            'slug': 'speech-timer', 'id': 'speech', 'h1': 'Speech Timer',
            'label': 'Speech Timer',
            'title': 'Speech Timer with Green, Amber and Red Lights | StopwatchPro',
            'desc': ('Free online speech timer with green, amber and red warning lights. Set your speaking '
                     'time and a warning point, watch the lights while you talk, and see any overtime counted.'),
            'keywords': 'speech timer, presentation timer, speaking time, toastmasters timer, public speaking timer',
            'intro': ('Set the length of your talk and how early the amber warning appears. The light starts '
                      'green, turns amber when time is nearly up, turns red at the limit, then counts your '
                      'overtime.'),
            'info': SPEECH_INFO, 'faq': SPEECH_FAQ,
            'css': ('.lamp-row{display:flex;gap:12px;justify-content:center;margin-bottom:16px;}\n'
                    '.lamp{width:28px;height:28px;border-radius:50%;background:currentColor;opacity:.16;'
                    'transition:opacity .2s, box-shadow .2s;}\n'
                    '.lamp-green{color:#157a4c;}.lamp-amber{color:#b57612;}.lamp-red{color:#c2263c;}\n'
                    '.lamp.on{opacity:1;box-shadow:0 0 0 5px color-mix(in srgb,currentColor 20%,transparent);}\n'),
        },
        {
            'slug': 'reaction-time-test', 'id': 'reaction', 'h1': 'Reaction Time Test',
            'label': 'Reaction Test',
            'title': 'Reaction Time Test – Measure Your Click Speed | StopwatchPro',
            'desc': ('Free reaction time test. Click the panel when it turns green and get five trials with '
                     'your last, best and average reaction time in milliseconds.'),
            'keywords': 'reaction time test, reaction speed, click speed test, reflex test, milliseconds',
            'intro': ('Click the panel as soon as it turns green. Five trials, with your last, best and '
                      'average times in milliseconds.'),
            'info': REACTION_INFO, 'faq': REACTION_FAQ,
            'css': ('.reaction-pad{display:flex;flex-direction:column;align-items:center;justify-content:center;'
                    'gap:12px;width:100%;min-height:240px;border:2px solid var(--border);'
                    'border-radius:var(--radius);background:var(--surface-alt);color:var(--text);font:inherit;'
                    'cursor:pointer;padding:22px;transition:background .15s,border-color .15s,color .15s;}\n'
                    '.reaction-pad.go{background:#157a4c;border-color:#157a4c;color:#fff;}\n'
                    '.reaction-pad.early{background:#b3303f;border-color:#b3303f;color:#fff;}\n'
                    '.reaction-msg{font-size:1rem;font-weight:600;max-width:34ch;line-height:1.5;}\n'
                    '.reaction-ms{font-family:var(--mono);font-size:2rem;}\n'
                    '.rt-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:22px;}\n'
                    '.rt-stat{background:var(--surface-alt);border:1px solid var(--border);'
                    'border-radius:var(--radius-sm);padding:12px 8px;display:flex;flex-direction:column;gap:4px;}\n'
                    '.rt-k{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);'
                    'font-weight:700;}.rt-v{font-family:var(--mono);font-size:1.05rem;}\n'
                    '@media(max-width:560px){.rt-stats{grid-template-columns:1fr;}}\n'),
        },
        {
            'slug': 'work-hours-calculator', 'id': 'hours', 'h1': 'Work Hours Calculator',
            'label': 'Work Hours',
            'title': 'Work Hours Calculator – Shift Length & Decimal Hours | StopwatchPro',
            'desc': ('Free work hours calculator. Enter start and end times plus an unpaid break to get shift '
                     'length, decimal hours for payroll, and an optional pay estimate.'),
            'keywords': 'work hours calculator, shift calculator, timesheet calculator, decimal hours, hours worked',
            'intro': ('Enter a start and end time plus any unpaid break to get your shift length in hours and '
                      'minutes, decimal hours, and an estimated pay figure.'),
            'info': HOURS_INFO, 'faq': HOURS_FAQ,
            'css': ('.wh-results{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:26px;}\n'
                    '.wh-result{background:var(--surface-alt);border:1px solid var(--border);'
                    'border-radius:var(--radius-sm);padding:14px 10px;display:flex;flex-direction:column;gap:6px;}\n'
                    '.wh-k{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);'
                    'font-weight:700;}.wh-v{font-family:var(--mono);font-size:1.4rem;}\n'
                    '@media(max-width:560px){.wh-results{grid-template-columns:1fr;}}\n'),
        },
        {
            'slug': 'date-countdown', 'id': 'datecount', 'h1': 'Date Countdown',
            'label': 'Date Countdown',
            'title': 'Date Countdown – Days Until Any Date | StopwatchPro',
            'desc': ('Free date countdown. Pick a date and time to see the days, hours, minutes and seconds '
                     'remaining, or how long has passed since it.'),
            'keywords': 'date countdown, days until, countdown to date, days between dates, event countdown',
            'intro': ('Pick a date and optional time to see exactly how many days, hours, minutes and seconds '
                      'remain — or how long has passed since.'),
            'info': DATECOUNT_INFO, 'faq': DATECOUNT_FAQ,
            'css': ('.dc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:26px;}\n'
                    '.dc-cell{background:var(--surface-alt);border:1px solid var(--border);'
                    'border-radius:var(--radius-sm);padding:14px 8px;display:flex;flex-direction:column;gap:6px;}\n'
                    '.dc-num{font-family:var(--mono);font-size:1.6rem;font-weight:600;'
                    'font-variant-numeric:tabular-nums;}\n'
                    '.dc-lab{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);'
                    'font-weight:700;}\n'
                    '@media(max-width:560px){.dc-grid{grid-template-columns:repeat(2,1fr);}}\n'),
        },
        {
            'slug': 'breathing-timer', 'id': 'breathe', 'h1': 'Breathing Timer',
            'label': 'Breathing Timer',
            'title': 'Breathing Timer – Guided Box Breathing Pacer | StopwatchPro',
            'desc': ('Free guided breathing timer with adjustable inhale, hold and exhale phases. Follow the '
                     'circle for box breathing, 4-7-8 or your own pace.'),
            'keywords': 'breathing timer, box breathing, guided breathing, 4-7-8 breathing, breathing exercise',
            'intro': ('A guided breathing pacer with adjustable inhale, hold, exhale and hold phases. The circle '
                      'expands as you breathe in and settles as you breathe out.'),
            'info': BREATHE_INFO, 'faq': BREATHE_FAQ,
            'css': ('.breath-stage{display:flex;align-items:center;justify-content:center;height:250px;'
                    'margin:6px 0 10px;}\n'
                    '.breath-circle{width:132px;height:132px;border-radius:50%;border:3px solid var(--accent);'
                    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;'
                    'background:color-mix(in srgb,var(--accent) 10%,transparent);transform:scale(1);'
                    'transition:transform 4s ease-in-out;will-change:transform;}\n'
                    '.breath-circle.in{transform:scale(1.45);}.breath-circle.out{transform:scale(.92);}\n'
                    '.breath-phase{font-family:var(--display);font-size:.95rem;font-weight:700;}\n'
                    '.breath-left{font-family:var(--mono);font-size:1.3rem;}\n'
                    '.fs-mode .breath-stage{height:min(60vh,420px);}\n'
                    '.fs-mode .breath-circle{width:200px;height:200px;}\n'
                    '.fs-mode .breath-phase{font-size:1.4rem;}.fs-mode .breath-left{font-size:2rem;}\n'),
        },
    ]


BLOG_HOWTO = [
    ('p', 'Most people do not decide to put off a task; they decide to put it off for a moment. The problem '
          'is that the moment has no end. A timer gives it one. Two minutes of real work is small enough that '
          'there is nothing to negotiate about, and a clock makes the boundary visible.'),
    ('h2', 'Why two minutes works'),
    ('p', 'The hardest part of a task is usually the transition into it. A two-minute block removes the '
          'question of whether you have time, because almost everyone has two minutes. It also removes the '
          'question of whether you can do the whole thing, because you are not trying to. You are only '
          'trying to start, and starting is a much smaller request.'),
    ('p', 'Once you are in the task, the reasons you avoided it tend to shrink. A blank page becomes a page '
          'with a sentence on it. A pile of emails becomes three emails answered. The timer is what gets you '
          'to that point without needing motivation first.'),
    ('h2', 'How to run a two-minute block'),
    ('ol', [
        'Write down the task in one line, small enough to be specific: “open the report and write the '
        'introduction heading”, not “finish the report”.',
        'Set a two-minute countdown and press start. The <a href="countdown-timer.html">countdown timer</a> '
        'can save a two-minute preset so you do not have to type it again.',
        'Work only on that line until the alert sounds. If another task comes to mind, put it on a list '
        'instead of following it.',
        'When the timer ends, decide: stop, or carry on with a longer block. Both answers are allowed, and '
        'stopping after two honest minutes is a success, not a failure.',
    ]),
    ('h3', 'If two minutes still feels too long'),
    ('p', 'Use one minute, or even thirty seconds. The length is not the point; the point is that the block '
          'has a definite end, so starting costs you almost nothing.'),
    ('h2', 'Turning starts into sessions'),
    ('p', 'Two-minute blocks are a wedge, not a whole system. Once a task is open, switching to a longer '
          'block is usually easy: set the <a href="pomodoro-timer.html">Pomodoro timer</a> for 25 minutes, '
          'or a <a href="stopwatch.html">stopwatch</a> if you would rather count up and stop when you '
          'naturally pause. The <a href="guide-pomodoro-technique.html">Pomodoro guide</a> covers how to '
          'structure those longer blocks and what to do with the breaks.'),
    ('h2', 'What to do when you keep resetting the timer'),
    ('p', 'If you find yourself resetting again and again without starting, the task is probably not defined '
          'well enough. Make the next action physical and tiny: open the file, find the reference, write '
          'the first heading. Vague tasks invite delay because there is nothing concrete to begin.'),
    ('p', 'The second common cause is environment. A phone within reach will win against a two-minute block '
          'almost every time. Put it in another room for the block, or at least face down and out of reach.'),
    ('h2', 'A short note on perfectionism'),
    ('p', 'Two minutes of work is allowed to be bad. The first sentence can be clumsy, the first sketch can '
          'be wrong. Editing something is faster than editing nothing, and the timer exists to get something '
          'onto the page before judgement arrives.'),
    ('h2', 'Frequently Asked Questions'),
]

BLOG_HOWTO_FAQ = [
    ('How many two-minute blocks should I do a day?',
     'As many as you need to start the things you are avoiding. Two or three is usually enough to break the '
     'back of a stalled day; the blocks are not meant to replace longer focused sessions.'),
    ('Do I have to stop when the timer ends?',
     'No. The end of the block is a decision point, not a stop signal. If you are making progress, keep '
     'going with a longer timer.'),
    ('What if the task genuinely takes longer than two minutes?',
     'Almost everything does. The block only covers the start. Use it to get into the task, then switch to '
     'a countdown or Pomodoro block for the rest.'),
    ('Is this the same as the two-minute rule for habits?',
     'It is related. Habit advice uses two minutes to make a new routine easy to begin; here the same idea '
     'is applied to a task you are avoiding, with a visible clock.'),
]

BLOG_TIMEBOX = [
    ('p', 'Timeboxing is the practice of giving an activity a fixed slot in your day and then working inside '
          'that slot. Instead of a list that expands to fill whatever time is available, you decide in '
          'advance how long each thing gets. The clock becomes the limit, which is usually more honest than '
          'the list.'),
    ('h2', 'Why fixed blocks beat open lists'),
    ('p', 'An open list has no sense of capacity. Ten items look the same whether you have two free hours or '
          'seven. A calendar shows the truth: the day is finite, and something has to give. Timeboxing forces '
          'that choice at planning time rather than at the end of an overrun afternoon.'),
    ('h2', 'A simple way to plan a day'),
    ('ol', [
        'List everything you think you need to do, without judging it.',
        'Mark the one or two items that would make the day worthwhile if nothing else happened.',
        'Give those items real blocks, with a start and an end, in your calendar.',
        'Group small tasks into a single block rather than scattering them. Fifteen short items become one '
        '45-minute admin slot.',
        'Leave gaps between blocks. Back-to-back slots fail the first time a meeting runs over.',
    ]),
    ('h2', 'Choosing block lengths'),
    ('table', ([['Type of work', 'Typical block'],
                ['Deep work: writing, coding, analysis', '60–90 minutes'],
                ['Study or reading', '25–50 minutes'],
                ['Admin, email, small errands', '15–30 minutes'],
                ['Meetings', '25 or 50 minutes, not 30 or 60'],
                ['Breaks', '5–15 minutes, actually away from the screen']])),
    ('p', 'The meeting row is not a joke. A 25-minute slot leaves five minutes to write notes and walk to '
          'the next thing. A 50-minute slot does the same for an hour.'),
    ('h2', 'Running a block'),
    ('p', 'Start the block with the <a href="countdown-timer.html">countdown timer</a> set to its length. '
          'Decide before you start what “done” means for that block, because a block without a target '
          'becomes browsing. When the alert sounds, stop even if you are mid-flow: note where you stopped '
          'so the next block can start cleanly.'),
    ('p', 'If you prefer counting up and stopping at a natural point, a <a href="stopwatch.html">stopwatch</a> '
          'with lap markers works well. For repeated focus-and-break cycles, the '
          '<a href="pomodoro-timer.html">Pomodoro timer</a> handles the switching for you.'),
    ('h2', 'Where timeboxing usually breaks'),
    ('ul', [
        '<strong>Blocks that are too long.</strong> A four-hour block is a wish. Two 90-minute blocks with a '
        'real break in between survive contact with a normal day.',
        '<strong>No buffer.</strong> Plan for roughly two-thirds of your available time and leave the rest '
        'for the unexpected.',
        '<strong>Ignoring the clock.</strong> A block you do not start on time is a suggestion. Use an '
        '<a href="alarm.html">alarm</a> for the start as well as the end.',
        '<strong>Overplanning.</strong> If the first hour of the day is spent rebuilding the plan, the plan '
        'is too complicated.',
    ]),
    ('h2', 'Timeboxing around a job that interrupts you'),
    ('p', 'If your day is full of interruptions, box the interruptions themselves. Give email and messaging '
          'two fixed windows and keep them closed outside those windows. Keep one short block free each '
          'afternoon for whatever arrived. The goal is not a perfect day; it is knowing where the time went, '
          'which is what makes the next day easier to plan.'),
    ('h2', 'Reviewing the week'),
    ('p', 'At the end of the week, compare what you planned with what happened. Most people find two '
          'patterns: certain tasks always take longer than estimated, and certain blocks always get '
          'cannibalised by meetings. Both are fixable once they are visible, and neither is visible from a '
          'to-do list.'),
    ('h2', 'Frequently Asked Questions'),
]

BLOG_TIMEBOX_FAQ = [
    ('What is the difference between timeboxing and a to-do list?',
     'A to-do list records what needs doing. A timebox decides when it will happen and how long it gets, '
     'which is what turns a list into a plan.'),
    ('How long should a timebox be?',
     'Long enough to make progress, short enough that you will actually start. 25 to 90 minutes suits most '
     'focused work; 15 to 30 minutes suits admin.'),
    ('What if I finish early?',
     'Stop and use the remaining minutes as a buffer, or start the next block early. Finishing early is not '
     'a reason to add more work to the same box.'),
    ('Does timeboxing work for study?',
     'Yes. It pairs naturally with the Pomodoro technique: a 25-minute study box followed by a five-minute '
     'break, repeated four times.'),
]

BLOG_MEETING = [
    ('p', 'A meeting that ends on time is rarely an accident. It is usually the result of three decisions '
          'made before anyone joins the call: a stated outcome, an agenda with time attached to each item, '
          'and a visible clock that everyone can see.'),
    ('h2', 'Start with the outcome, not the topic'),
    ('p', '“Discuss the launch” is a topic. “Decide whether we launch on the 14th or the 21st” is an '
          'outcome. A meeting with an outcome can finish early, because you know when you are done. A '
          'meeting with only a topic will expand to fill whatever time is booked.'),
    ('h2', 'Put times next to agenda items'),
    ('p', 'An agenda that lists five items is a wish. An agenda that gives them 5, 10, 10, 15 and 5 minutes '
          'is a plan, and it adds up to 45 minutes with a five-minute buffer. The arithmetic itself does '
          'most of the work: if the items do not fit, something has to move before the meeting, when it is '
          'cheap to move.'),
    ('table', ([['Item', 'Minutes'],
                ['Context and decisions since last time', '5'],
                ['Blocking issue', '10'],
                ['Options and trade-offs', '10'],
                ['Decision and owner', '15'],
                ['Next steps and dates', '5']])),
    ('h2', 'Make the clock visible'),
    ('p', 'A timer on the shared screen changes behaviour more than any reminder in the invitation. Set a '
          '<a href="countdown-timer.html">countdown timer</a> for the length of the meeting, or for each '
          'agenda item, and leave it on screen. When the amber light appears, the current item is finishing; '
          'when it turns red, the group decides whether to extend deliberately or stop. A '
          '<a href="speech-timer.html">speech timer</a> is useful for this because the colour is readable at '
          'a glance in a video call.'),
    ('p', 'If the meeting is in a room, put the timer where the chair can see it, not just the note-taker. '
          'An <a href="alarm.html">alarm</a> five minutes before the end is a useful backup when the screen '
          'is being used for slides.'),
    ('h2', 'Assign timekeeping to a person'),
    ('p', '“Someone should watch the time” means nobody will. Name a timekeeper in the invitation and give '
          'them permission to interrupt. The sentence “we are at the ten-minute mark on this item” is easier '
          'to say when the role was agreed in advance.'),
    ('h2', 'Protect the last five minutes'),
    ('p', 'Meetings often end with a rushed summary and no clear owner for anything. Reserve the last five '
          'minutes for three questions: what did we decide, who does what by when, and what still needs a '
          'separate conversation. Writing the answers in the chat as you go makes the follow-up note almost '
          'free.'),
    ('h2', 'When the meeting is running long'),
    ('ul', [
        'Finish the current item, then stop. A clean ending with two items deferred is better than a rushed '
        'pass through everything.',
        'Decide out loud: extend by ten minutes, or schedule a follow-up. Do not drift into overtime by '
        'default.',
        'Send the unfinished items to the people who actually need them rather than reconvening everyone.',
        'If the same meeting always overruns, the agenda is too full. Cut an item permanently rather than '
        'shortening every item a little.',
    ]),
    ('h2', 'The 25-minute default'),
    ('p', 'For recurring meetings with a single purpose, book 25 minutes instead of 30. The shorter box '
          'concentrates attention, and the five spare minutes give you room to write the summary while it is '
          'still fresh. For a longer session, 50 minutes is usually enough, with a real break before the next '
          'thing.'),
    ('p', 'For more on planning the rest of the day around your meetings, see our guide to '
          '<a href="blog-timeboxing-your-day.html">timeboxing your day</a>.'),
    ('h2', 'Frequently Asked Questions'),
]

BLOG_MEETING_FAQ = [
    ('How do I stop people from talking past the end?',
     'Show a visible timer and agree a timekeeper. A shared, neutral clock makes the interruption about the '
     'plan rather than about one person cutting another off.'),
    ('What is a good default meeting length?',
     '25 minutes for a focused item and 50 for a fuller agenda. Both leave buffer for notes and the walk to '
     'the next thing, unlike 30 and 60.'),
    ('Should every agenda item have a time?',
     'Yes. Times make the total visible, so an overloaded agenda is obvious before the meeting starts rather '
     'than during it.'),
    ('What if the meeting finishes early?',
     'End it. Finishing early is a sign the outcome was clear, and it gives everyone time back.'),
]

BLOG_DRIFT = [
    ('p', 'A timer that reads 10:00 when the real elapsed time is 10:07 is not broken; it is doing what '
          'browsers and phones are designed to do. Understanding why timers drift is the difference between '
          'trusting a measurement and being misled by one.'),
    ('h2', 'Counting ticks is fragile'),
    ('p', 'A simple timer adds one second to a counter every time its interval fires. That works until the '
          'interval does not fire on time. Browsers throttle timers in background tabs, phones slow '
          'JavaScript when the screen locks, and a busy page can delay a callback by hundreds of '
          'milliseconds. Each delay is tiny; a thousand of them is not.'),
    ('p', 'The fix is to stop counting ticks and read the clock instead. A correct timer stores the start '
          'time and, on every update, calculates the difference from the current time. Late updates then '
          'show the correct value rather than accumulating error. The tools on this site work this way, '
          'which is why a tab that was asleep for a minute catches up instead of losing a minute.'),
    ('h2', 'Background tabs and sleeping devices'),
    ('ul', [
        'Browsers reduce timer frequency in hidden tabs, sometimes to once per minute.',
        'Operating systems may suspend a laptop or phone entirely, stopping timers completely.',
        'Audio and video calls, heavy pages and battery-saver modes all increase the chance of throttling.',
        'Waking from sleep can leave a page running for a moment before its timers resume.',
    ]),
    ('p', 'For anything important, keep the tab visible and the device awake. If a timer must run while the '
          'screen is off, use the device clock app rather than a browser tab, or check back and verify the '
          'elapsed time against a wall clock.'),
    ('h2', 'Long durations and clock changes'),
    ('p', 'Timers that measure elapsed time should use a monotonic source, which is not affected by the user '
          'or the network changing the system clock. A countdown to a calendar date is different: it must '
          'use the real wall clock, including time zones and daylight saving, which is why date countdowns '
          'recalculate from the target timestamp instead of adding days one at a time.'),
    ('h2', 'A five-point accuracy checklist'),
    ('ol', [
        'Prefer a timer that recalculates from the clock rather than counting intervals. Our '
        '<a href="stopwatch.html">stopwatch</a> and <a href="countdown-timer.html">countdown timer</a> both '
        'do this.',
        'Keep the tab in the foreground for timing that matters.',
        'Disable battery-saver mode when you need precise long runs.',
        'For anything over an hour, sanity-check the reading against a second device.',
        'When comparing results, keep the method identical: same device, same conditions.',
    ]),
    ('h2', 'Reaction times are a different problem'),
    ('p', 'Measuring a human reaction adds display latency and input latency on top of the timer itself. A '
          'screen that refreshes 60 times a second can add up to about 16 ms before the change is even '
          'drawn; a wireless mouse adds its own delay. That is why the '
          '<a href="reaction-time-test.html">reaction time test</a> is best used to compare your own runs on '
          'the same hardware rather than to produce an absolute score.'),
    ('h2', 'What drift does and does not affect'),
    ('p', 'Drift matters when the elapsed time is the product: a race, a lab step, a billable hour. It '
          'matters less when the timer is a prompt to move on, such as a writing sprint or a classroom '
          'transition. Knowing which one you are doing tells you how much engineering the moment needs. '
          'Our <a href="work-hours-calculator.html">work hours calculator</a> avoids the issue entirely by '
          'subtracting clock times after the fact, which is the right approach for timesheets.'),
    ('h2', 'Frequently Asked Questions'),
]

BLOG_DRIFT_FAQ = [
    ('Why did my timer lose time while the tab was in the background?',
     'Browsers throttle timers in hidden tabs. A timer that counts interval callbacks falls behind; one that '
     'recalculates from the start time shows the correct value as soon as it runs again.'),
    ('Is a phone stopwatch more accurate than a browser timer?',
     'Both depend on the same underlying clock. A native app is less likely to be throttled while the screen '
     'is off, but it can be paused by the operating system too.'),
    ('Does changing the system clock affect a stopwatch?',
     'A well-built stopwatch uses a monotonic clock that ignores manual clock changes, so elapsed time stays '
     'correct. A date countdown deliberately follows the calendar clock.'),
    ('How accurate is the millisecond display?',
     'The display updates to the millisecond, but no browser timer is a laboratory instrument. Treat the '
     'last digits as resolution, not guaranteed precision.'),
]

POSTS = [
    {
        'slug': 'blog-two-minute-rule', 'tag': 'Focus',
        'title': 'The Two-Minute Rule: How a Timer Beats Procrastination | StopwatchPro',
        'h1': 'The Two-Minute Rule: How a Timer Beats Procrastination',
        'desc': ('A practical guide to starting avoided tasks with a two-minute timer block: why it works, '
                 'how to run one, and how to turn a start into a full session.'),
        'lede': ('A two-minute block is small enough that there is nothing to negotiate about, and a clock '
                 'makes the boundary visible. Here is how to use one to get started.'),
        'cta': ('<strong>Start a two-minute block.</strong><br>Open the free countdown timer, set two minutes '
                'and begin.<br><a class="btn" href="countdown-timer.html">Open the countdown timer</a>'),
        'body': BLOG_HOWTO, 'faq': BLOG_HOWTO_FAQ,
        'related': ['guide-pomodoro-technique.html', 'countdown-timer.html', 'stopwatch.html'],
    },
    {
        'slug': 'blog-timeboxing-your-day', 'tag': 'Planning',
        'title': 'Timeboxing Your Day: How to Plan With a Timer | StopwatchPro',
        'h1': 'Timeboxing Your Day: How to Plan With a Timer',
        'desc': ('How to plan a realistic day with fixed time blocks: lengths that work, where timeboxing '
                 'breaks, and how to review the week without a complicated system.'),
        'lede': ('Give each activity a fixed slot, then work inside it. A short practical guide to planning a '
                 'day that survives contact with reality.'),
        'cta': ('<strong>Put a block on the clock.</strong><br>Open the countdown timer, set your block length '
                'and protect it.<br><a class="btn" href="countdown-timer.html">Open the countdown timer</a>'),
        'body': BLOG_TIMEBOX, 'faq': BLOG_TIMEBOX_FAQ,
        'related': ['blog-meeting-that-ends-on-time.html', 'pomodoro-timer.html', 'alarm.html'],
    },
    {
        'slug': 'blog-meeting-that-ends-on-time', 'tag': 'Work',
        'title': 'How to Run a Meeting That Ends on Time | StopwatchPro',
        'h1': 'How to Run a Meeting That Ends on Time',
        'desc': ('A repeatable way to keep meetings inside their slot: outcomes instead of topics, timed '
                 'agenda items, a visible clock and a protected last five minutes.'),
        'lede': ('Three decisions before anyone joins the call do most of the work: a stated outcome, timed '
                 'agenda items, and a clock everyone can see.'),
        'cta': ('<strong>Put a visible clock on the call.</strong><br>Share the speech timer so everyone can '
                'see green, amber and red.<br><a class="btn" href="speech-timer.html">Open the speech timer</a>'),
        'body': BLOG_MEETING, 'faq': BLOG_MEETING_FAQ,
        'related': ['blog-timeboxing-your-day.html', 'speech-timer.html', 'countdown-timer.html'],
    },
    {
        'slug': 'blog-why-timers-drift', 'tag': 'Accuracy',
        'title': 'Why Your Timer Drifts, and How to Time Things Accurately | StopwatchPro',
        'h1': 'Why Your Timer Drifts, and How to Time Things Accurately',
        'desc': ('Why browser and phone timers lose time, what throttling does to a hidden tab, and a simple '
                 'checklist for timing things accurately without special equipment.'),
        'lede': ('A timer that reads 10:00 when seven minutes have really passed is not broken. Here is what '
                 'is happening, and how to measure time you can trust.'),
        'cta': ('<strong>Time it properly.</strong><br>The stopwatch recalculates from the clock, so late '
                'updates cannot make it drift.<br><a class="btn" href="stopwatch.html">Open the stopwatch</a>'),
        'body': BLOG_DRIFT, 'faq': BLOG_DRIFT_FAQ,
        'related': ['reaction-time-test.html', 'work-hours-calculator.html', 'guide-time-practice-exams.html'],
    },
]


# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────

def read(name):
    with open(os.path.join(ROOT, name), encoding='utf-8', errors='replace') as handle:
        return handle.read()


def write(name, text):
    with open(os.path.join(ROOT, name), 'w', encoding='utf-8', newline='') as handle:
        handle.write(text)


def esc(value):
    return html.escape(value, quote=True)


def hreflang_block(url):
    lines = []
    for code, _ in LANGS:
        href = url if code == 'en' else url + ('&lang=' + code if '?' in url else '?lang=' + code)
        lines.append('  <link rel="alternate" hreflang="%s" href="%s" />' % (code, href))
    lines.append('  <link rel="alternate" hreflang="x-default" href="%s" />' % url)
    return '\n'.join(lines) + '\n'


def jsonld(data):
    return ('<script type="application/ld+json">\n' +
            json.dumps(data, ensure_ascii=False, indent=2) + '\n</script>\n')


def render_blocks(blocks):
    out = []
    for kind, value in blocks:
        if kind in ('h2', 'h3'):
            out.append('<%s>%s</%s>' % (kind, value, kind))
        elif kind == 'p':
            out.append('<p>%s</p>' % value)
        elif kind in ('ul', 'ol'):
            items = ''.join('<li>%s</li>' % item for item in value)
            out.append('<%s>%s</%s>' % (kind, items, kind))
        elif kind == 'table':
            head, *rows = value
            thead = '<tr>' + ''.join('<th>%s</th>' % cell for cell in head) + '</tr>'
            body = ''.join('<tr>' + ''.join('<td>%s</td>' % cell for cell in row) + '</tr>' for row in rows)
            out.append('<table><thead>%s</thead><tbody>%s</tbody></table>' % (thead, body))
    return '\n'.join(out)


def faq_html(items):
    out = []
    for question, answer in items:
        out.append('<h3>%s</h3>\n<p>%s</p>' % (question, answer))
    return '\n'.join(out)


def faq_schema(items):
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'inLanguage': 'en',
        'mainEntity': [
            {'@type': 'Question', 'name': q,
             'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in items
        ],
    }


def head_meta(title, desc, keywords, url):
    return (
        '<title>%s</title>\n'
        '<meta name="description" content="%s" />\n'
        '<meta name="keywords" content="%s" />\n'
        '<link rel="canonical" href="%s" />\n' % (esc(title), esc(desc), esc(keywords), url) +
        hreflang_block(url) +
        '<meta name="robots" content="index, follow" />\n'
        '<meta name="author" content="StopwatchPro" />\n'
        '<meta property="og:type" content="website" />\n'
        '<meta property="og:url" content="%s" />\n'
        '<meta property="og:title" content="%s" />\n'
        '<meta property="og:description" content="%s" />\n'
        '<meta property="og:site_name" content="StopwatchPro" />\n'
        '<meta name="twitter:card" content="summary" />\n'
        '<meta name="twitter:title" content="%s" />\n'
        '<meta name="twitter:description" content="%s" />\n' %
        (url, esc(title), esc(desc), esc(title), esc(desc))
    )


HEAD_STRIP = [
    r'<title>.*?</title>[ \t]*\r?\n',
    r'[ \t]*<meta\s+name="description"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<meta\s+name="keywords"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<link\s+rel="canonical"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<meta\s+name="robots"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<meta\s+name="author"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<meta\s+property="og:(?:type|url|title|description|site_name)"[^>]*>[ \t]*\r?\n',
    r'[ \t]*<meta\s+name="twitter:(?:card|title|description)"[^>]*>[ \t]*\r?\n',
]


def replace_head(source, meta):
    """Swap the page's title, description, canonical, hreflang and social tags."""
    for pattern in HEAD_STRIP:
        source = re.sub(pattern, '', source, flags=re.S)
    anchor = '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n'
    if anchor not in source:
        raise SystemExit('no viewport anchor to insert metadata after')
    return source.replace(anchor, anchor + meta, 1)


# ─────────────────────────────────────────────────────────────
# Tool pages
# ─────────────────────────────────────────────────────────────

def build_tool_page(base, spec):
    url = SITE + spec['slug'] + '.html'
    source = base

    source = replace_head(source, head_meta(spec['title'], spec['desc'], spec['keywords'], url))

    # JSON-LD: replace the first FAQPage block with app + FAQ schema.
    schema = (
        jsonld({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            'inLanguage': 'en',
            'name': spec['h1'] + ' | StopwatchPro',
            'url': url,
            'description': spec['desc'],
            'applicationCategory': 'UtilitiesApplication',
            'operatingSystem': 'Any',
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
        }) + '\n' + jsonld(faq_schema(spec['faq']))
    )
    source = re.sub(r'<script type="application/ld\+json">.*?</script>\n', schema, source, count=1, flags=re.S)

    source = re.sub(r'<body data-tool="[^"]*">', '<body data-tool="%s">' % spec['slug'], source, count=1)
    source = re.sub(
        r'<main id="app">.*?</main>',
        '<main id="app"><div class="tool-shell"><div class="tool-title"><h1>%s</h1></div></div></main>'
        % spec['h1'], source, count=1, flags=re.S)
    source = re.sub(r'<p id="toolIntro" class="tool-intro">.*?</p>',
                    '<p id="toolIntro" class="tool-intro">%s</p>' % spec['intro'],
                    source, count=1, flags=re.S)

    info = '<section class="info-block">\n' + render_blocks(spec['info']) + '\n' + \
           faq_html(spec['faq']) + '\n</section>'
    source = re.sub(r'<section class="info-block">.*?</section>', lambda m: info, source, count=1, flags=re.S)

    extra = FIELD_CSS + spec['css'] + ':root{--accent-%s:%s;}\n' % (spec['id'], ACCENTS[spec['id']])
    source = source.replace('</style>', extra + '</style>', 1)
    return source


# ─────────────────────────────────────────────────────────────
# Blog pages
# ─────────────────────────────────────────────────────────────

def build_post_page(base, post):
    url = SITE + post['slug'] + '.html'
    source = base

    meta = head_meta(post['title'], post['desc'],
                     post.get('keywords', 'timer advice, time management, stopwatch guide, productivity'),
                     url)
    source = replace_head(source, meta)

    article_schema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        'inLanguage': 'en',
        'headline': post['h1'],
        'description': post['desc'],
        'dateModified': TODAY,
        'datePublished': TODAY,
        'author': {'@type': 'Organization', 'name': 'StopwatchPro'},
        'publisher': {'@type': 'Organization', 'name': 'StopwatchPro'},
        'mainEntityOfPage': url,
    }
    schema = jsonld(article_schema) + '\n' + jsonld(faq_schema(post['faq']))
    blocks = list(re.finditer(r'<script type="application/ld\+json">.*?</script>\n', source, flags=re.S))
    if len(blocks) >= 2:
        source = (source[:blocks[0].start()] + schema + source[blocks[1].end():])
    else:
        source = re.sub(r'<script type="application/ld\+json">.*?</script>\n', schema, source, count=1, flags=re.S)

    related = ''
    for slug in post['related']:
        label = TOOL_LABELS.get(slug) or {
            'guide-pomodoro-technique.html': 'Pomodoro technique guide',
            'guide-time-practice-exams.html': 'Timing practice exams',
        }.get(slug, slug)
        related += '<li><a href="%s">%s</a></li>' % (slug, label)

    blocks = list(post['body'])
    # The FAQ heading belongs after the call-to-action, directly above the
    # answers, so the reader is not left with an empty heading before the CTA.
    if blocks and blocks[-1] == ('h2', 'Frequently Asked Questions'):
        blocks = blocks[:-1]
    body = render_blocks(blocks) + ('\n' if blocks else '')
    main = (
        '<main>\n'
        '  <div class="page-tag">%s</div>\n'
        '  <article>\n'
        '  <h1>%s</h1>\n'
        '  <p class="lede">%s</p>\n'
        '%s\n'
        '  <div class="cta">%s</div>\n'
        '  <h2>Frequently Asked Questions</h2>\n'
        '%s\n'
        '  <h2>More reading</h2>\n'
        '  <ul>%s<li><a href="blog.html">All blog posts</a></li><li><a href="guides.html">All guides</a></li></ul>\n'
        '  </article>\n'
        '</main>' % (post['tag'], post['h1'], post['lede'], body, post['cta'],
                     faq_html(post['faq']), related)
    )
    source = re.sub(r'<main>.*?</main>', lambda m: main, source, count=1, flags=re.S)
    return source


def build_blog_index(base):
    url = SITE + 'blog.html'
    source = base
    meta = head_meta('Timer Blog: Focus, Planning and Accuracy | StopwatchPro',
                     ('Practical writing about time: starting avoided tasks, timeboxing a day, running '
                      'meetings that end on time, and measuring time accurately.'),
                     'timer blog, time management, productivity, focus, timeboxing', url)
    source = replace_head(source, meta)

    schema = jsonld({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        'inLanguage': 'en',
        'name': 'StopwatchPro Blog',
        'url': url,
        'description': ('Practical writing about time: focus, planning, meetings and measuring time '
                        'accurately.'),
    })
    blocks = re.findall(r'<script type="application/ld\+json">.*?</script>\n', source, flags=re.S)
    if blocks:
        source = source.replace(blocks[0], schema, 1)

    cards = ''
    for post in POSTS:
        cards += ('  <div class="card">\n'
                  '    <h2><a href="%s.html">%s</a></h2>\n'
                  '    <p>%s</p>\n'
                  '  </div>\n' % (post['slug'], post['h1'], post['desc']))
    main = (
        '<main>\n'
        '  <div class="page-tag">Blog</div>\n'
        '  <h1>The StopwatchPro blog</h1>\n'
        '  <p class="lede">Short, practical writing about time: how to start avoided tasks, plan a day that '
        'fits, run meetings that end on time and measure time you can trust. Each post links to the free '
        'tool that does the work.</p>\n'
        '%s'
        '  <div class="card">\n'
        '    <h2>Looking for step-by-step how-tos?</h2>\n'
        '    <p>The <a href="guides.html">guides library</a> covers Tabata timing, pacing a 5K, chess time '
        'controls, metronome practice and more. Prefer to go straight to a tool? Start with the '
        '<a href="stopwatch.html">stopwatch</a> or the <a href="countdown-timer.html">countdown timer</a>.</p>\n'
        '  </div>\n'
        '</main>' % cards
    )
    source = re.sub(r'<main>.*?</main>', lambda m: main, source, count=1, flags=re.S)
    return source


# ─────────────────────────────────────────────────────────────
# Site-wide wiring
# ─────────────────────────────────────────────────────────────

def tool_links_paragraph():
    links = ' '.join('<a href="%s">%s</a>' % (slug, TOOL_LABELS[slug]) for slug in TOOLS)
    return ('<p class="tool-links" style="margin-top:10px;"><strong>Timer tools:</strong> %s</p>'
            % links)


def wire_page(source):
    changed = False

    # Blog link in the header/footer nav next to Guides, once.
    if '<a href="blog.html">Blog</a>' not in source:
        if '<a href="guides.html">Guides</a>' in source:
            source = source.replace('<a href="guides.html">Guides</a>',
                                    '<a href="guides.html">Guides</a>\n    <a href="blog.html">Blog</a>')
            changed = True

    # Canonical footer tool list.
    paragraph = tool_links_paragraph()
    if re.search(r'<p class="tool-links"[^>]*>.*?</p>', source, flags=re.S):
        source = re.sub(r'<p class="tool-links"[^>]*>.*?</p>', lambda m: paragraph, source,
                        count=1, flags=re.S)
        changed = True

    # Social row in every footer.
    if 'footer-social' not in source and '</footer>' in source:
        source = source.replace('</footer>', SOCIAL + '\n</footer>', 1)
        changed = True

    return source, changed


def update_sitemap(pages):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for slug in pages:
        loc = SITE if slug == 'index.html' else SITE + slug
        lines.append('  <url><loc>%s</loc><lastmod>%s</lastmod></url>' % (loc, TODAY))
    lines.append('</urlset>')
    write('sitemap.xml', '\r\n'.join(lines) + '\r\n')


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    tool_base = read('tally-counter.html')
    post_base = read('guide-pomodoro-technique.html')

    for spec in tool_spec():
        page = build_tool_page(tool_base, spec)
        page, _ = wire_page(page)
        write(spec['slug'] + '.html', page)
        print('tool page:', spec['slug'] + '.html')

    for post in POSTS:
        page = build_post_page(post_base, post)
        page, _ = wire_page(page)
        write(post['slug'] + '.html', page)
        print('blog post:', post['slug'] + '.html')

    index = build_blog_index(post_base)
    index, _ = wire_page(index)
    write('blog.html', index)
    print('blog index: blog.html')

    # Wire the shared footer/nav on every existing page.
    for name in sorted(f for f in os.listdir(ROOT) if f.endswith('.html')):
        if name in SKIP_PAGES:
            continue
        path = os.path.join(ROOT, name)
        source = read(name)
        updated, changed = wire_page(source)
        if changed and updated != source:
            write(name, updated)
            print('wired:', name)

    pages = sorted(f for f in os.listdir(ROOT)
                   if f.endswith('.html') and f not in SKIP_PAGES)
    pages = (['index.html'] + [p for p in pages if p != 'index.html'])
    update_sitemap(pages)
    print('sitemap entries:', len(pages))
    return 0


if __name__ == '__main__':
    sys.exit(main())
