// Ready-made breakdowns. Role outlook and skill demand come from wef.js.
// Task shares and AI percentages are estimates: the report has no task-level figures.
// Task:  [name, share of time %, AI alone %, with AI %, what AI does, what stays with the person]
// Skill: [name, matching WEF skill, why it matters here, first step, task numbers]
const RAW = [
  ['Product designer', 'UI and UX designers', ['Graphic designers', 'Web developers', 'Product managers'],
    'The headcount barely moves, but the jobs inside it turn over. Drafting screens gets cheap, choosing the right one does not.', [
    ['User research', 15, 15, 50, 'Transcribes interviews, groups quotes, finds repeats in feedback.', 'You choose who to ask and what about, and notice what people leave unsaid.'],
    ['Screen design', 23, 35, 45, 'Assembles screens from components and drafts many variants in minutes.', 'You pick the variant that solves the problem and finish the details.'],
    ['Prototyping', 10, 45, 40, 'Turns a description or a mockup into a working prototype.', 'You decide which assumption to test and what counts as an answer.'],
    ['Design system upkeep', 10, 30, 45, 'Finds inconsistencies, documents components, updates tokens.', 'You agree the rules with the team, and the exceptions to them.'],
    ['Stakeholder alignment', 20, 5, 25, 'Prepares meeting notes and a list of decisions.', 'You hear the objections, hold a position and find common ground.'],
    ['Choosing a direction', 14, 8, 37, 'Lists risks and shows how others solved it.', 'You take responsibility when the data runs out.'],
    ['Interface copy', 8, 50, 38, 'Drafts and trims copy, keeps the tone consistent.', 'You check meaning wherever a mistake is expensive.'],
  ], [
    ['Design for AI products', 'AI literacy', 'More products now give answers that can be wrong. That needs its own states and rules.', 'Take one AI feature and design what people see when it is wrong, unsure or silent.', [1, 5]],
    ['Prototyping with AI', 'AI, automation and data application', 'A working prototype settles arguments that a static mockup only starts.', 'Build one live screen with an AI tool and put it in front of a colleague.', [2, 3]],
    ['Creative judgement', 'Creative thinking', 'AI gives you plenty of acceptable options. Someone has to say which one is right, and why.', 'Generate ten versions of a screen and write down why nine of them lost.', [1, 6]],
    ['Problem framing', 'Analytical and systems thinking', 'When making a version costs little, the expensive mistake is solving the wrong problem.', 'Describe your current task in three lines: whose problem, how you will know, what is out of scope.', [0, 5]],
    ['Bringing people along', 'Leadership and social influence', 'Faster drafts mean more decisions to agree on, and that part stays between people.', 'Before the next review, write down the strongest objection and your answer to it.', [4]],
  ]],
  ['Accountant', 'Accountants and auditors', ['Accounting, bookkeeping and payroll clerks', 'Financial analysts', 'Risk management specialists'],
    'One of the larger expected declines among professional roles. Routine records go first, judgement and advice hold.', [
    ['Coding transactions', 18, 60, 30, 'Reads invoices and receipts and posts them to accounts.', 'You sort out what the system could not recognise.'],
    ['Reconciliations', 17, 40, 45, 'Matches payments and flags differences.', 'You find out from real people why the numbers differ.'],
    ['Financial reporting', 20, 30, 50, 'Assembles statements and checks totals.', 'You sign off and answer for the result.'],
    ['Payroll and tax filing', 12, 35, 45, 'Calculates pay, deductions and returns.', 'You handle unusual cases and explain them to the person affected.'],
    ['Accounting judgements', 15, 8, 42, 'Finds the relevant standards and similar cases.', 'You choose the treatment and defend it to an auditor.'],
    ['Advising management', 18, 7, 38, 'Prepares figures and scenarios.', 'You say what a decision will mean for this company.'],
  ], [
    ['Automating the ledger', 'AI, automation and data application', 'The person who writes the rules for the system runs the books.', 'Map the path of one invoice and mark each step where someone only moves data along.', [0, 1]],
    ['Checking AI output', 'AI literacy', 'A mistake in an automatic posting repeats hundreds of times until someone sees it.', 'Check twenty automatic postings by hand and note where the system goes wrong.', [0, 3]],
    ['Explaining the numbers', 'Analytical and systems thinking', 'Once the entries post themselves, managers still need to hear what they mean.', 'Add three sentences to your next report: what changed, why, and what to do.', [2, 5]],
    ['Risk and controls', 'Quality and risk management', 'Automated books still need someone who can prove they are right. Risk roles are growing while clerk roles shrink.', 'Write down three controls that would catch a wrong automatic entry.', [4, 1]],
    ['Ethics and governance', 'Business ethics and governance', 'A signature stays human, and so does the liability behind it.', 'Collect this year’s disputed cases with your reasoning in one folder.', [4, 2]],
  ]],
  ['Secondary school teacher', 'Secondary education teachers', ['Primary school and early childhood teachers', 'Special education teachers', 'University and higher education teachers'],
    'Employers see AI in education mostly as a support tool. It eases preparation and marking, and the lesson stays yours.', [
    ['Teaching lessons', 36, 3, 17, 'Suggests examples and exercises along the way.', 'You hold the attention of the room and see who is lost.'],
    ['Lesson preparation', 18, 35, 50, 'Drafts plans, handouts and tasks at several levels.', 'You fit them to your class and cut the excess.'],
    ['Marking', 18, 30, 45, 'Checks standard tasks and lists common mistakes.', 'You read the reasoning as well as the answer.'],
    ['Supporting students', 12, 3, 12, 'Helps you think a conversation through.', 'You notice that something is wrong and talk about it.'],
    ['Talking with parents', 6, 12, 38, 'Drafts messages.', 'You have the difficult conversation and keep their trust.'],
    ['Records and admin', 10, 50, 35, 'Fills in forms and compiles grades.', 'You check that the numbers tell the truth about a child.'],
  ], [
    ['Teaching with AI', 'AI literacy', 'Homework that AI finishes in a minute no longer shows what a student knows.', 'Rework one assignment so that students defend their reasoning out loud.', [1, 2]],
    ['Teaching how to doubt', 'Analytical and systems thinking', 'Students need practice at questioning a confident answer.', 'Give the class an AI answer with two mistakes in it and ask them to find both.', [0]],
    ['Learning in public', 'Curiosity and lifelong learning', 'Tools change every term. Students copy how you deal with that.', 'Try one new tool with your class and say aloud what you do not know yet.', [1, 0]],
    ['Noticing and listening', 'Active listening and empathy', 'Support for a student depends on an adult who pays attention.', 'Choose two quiet students and find five minutes for each this week.', [3, 4]],
    ['Mentoring', 'Mentoring and teaching', 'With AI preparing three levels of a task, guiding three speeds in one room is up to you.', 'Plan one lesson with three levels and decide who you will sit with.', [0, 1]],
  ]],
  ['Nurse', 'Nurses', ['Health technologists and technicians', 'Personal care workers', 'Generalist medical practitioners'],
    'The only role among both the fastest growing and the largest gains. AI mainly takes on paperwork.', [
    ['Procedures and medication', 28, 2, 13, 'Reminds you of protocol and cross-checks prescriptions.', 'You do it by hand and answer for safety.'],
    ['Monitoring patients', 22, 12, 48, 'Tracks vital signs and raises alerts.', 'You see what the monitor does not: colour, fear, confusion.'],
    ['Charting', 20, 40, 45, 'Turns speech into notes and fills in fields.', 'You make sure the record is true.'],
    ['Patient and family support', 14, 2, 10, 'Prepares leaflets in plain language.', 'You calm people and explain things so that they are heard.'],
    ['Shift handover', 8, 25, 50, 'Compiles a summary for each patient.', 'You point out what matters and warn about risks.'],
    ['Supplies', 8, 50, 35, 'Counts stock and prepares orders.', 'You look into anything that does not add up.'],
  ], [
    ['Working with AI records', 'AI literacy', 'Automatic notes sound confident even when they are wrong.', 'Compare five automatic notes with what really happened.', [2, 5]],
    ['Clinical reasoning', 'Analytical and systems thinking', 'More alerts arrive every year. Someone has to tell the real one from the noise.', 'After a shift, review one case: what you noticed first, and why.', [1, 0]],
    ['Digital equipment', 'Technological literacy (excluding AI)', 'Care runs on more connected devices each year.', 'Pick the device your ward trusts least and learn how it fails.', [1, 5]],
    ['Staying steady', 'Agility, flexibility and resilience', 'Demand is growing faster than teams are. Lasting in the job is a skill of its own.', 'Agree one real break per shift with a colleague and protect each other’s.', [0, 4]],
    ['Difficult conversations', 'Active listening and empathy', 'Supporting a frightened person is still human work.', 'Prepare one opening line for a hard conversation and use it this week.', [3]],
  ]],
  ['Software developer', 'Software and applications developers', ['Web developers', 'Software testers', 'Full stack engineers', 'AI and machine learning specialists'],
    'The field is splitting: web developers and testers are expected to shrink while full stack and AI roles grow fast.', [
    ['Writing code', 30, 45, 45, 'Writes functions and whole modules from a description.', 'You set the boundaries and accept the work or send it back.'],
    ['Code review', 14, 25, 50, 'Finds bugs and departures from the rules.', 'You decide whether it should be done this way at all.'],
    ['Testing', 10, 50, 38, 'Writes tests and widens coverage.', 'You define what must never break.'],
    ['Debugging', 16, 22, 53, 'Reads logs and suggests causes.', 'You test the theory on a live system.'],
    ['Architecture', 14, 8, 42, 'Compares approaches and describes the consequences.', 'You choose what the team will live with for years.'],
    ['Clarifying requirements', 16, 8, 37, 'Finds gaps in a specification.', 'You work out what people actually need.'],
  ], [
    ['Building with AI', 'AI, automation and data application', 'This is where demand is growing. One in three employers already finds it hard to hire.', 'Ship one small internal tool where a model does part of the work, with a test for its mistakes.', [0, 2]],
    ['Reviewing AI code', 'AI literacy', 'There is more code to read, and the same amount of attention.', 'Write seven checks that AI-written code must pass before it reaches your main branch.', [1, 2]],
    ['Security', 'Cybersecurity and networks', 'Generated code repeats other people’s vulnerabilities.', 'Check one service against the OWASP Top 10.', [1, 4]],
    ['Systems thinking', 'Analytical and systems thinking', 'AI sees a file well and a whole system less well.', 'Draw your service on one page and walk the team through it.', [4, 3]],
    ['Programming', 'Programming', 'Employers disagree here: 36% expect to use it more and 24% less. It is a base to build on.', 'Keep one hour a week for code you write and explain without help.', [0, 3]],
  ]],
  ['Marketing manager', 'Marketing professionals', ['Digital marketing and strategy specialists', 'Social media strategists', 'Advertising professionals'],
    'General marketing roles stay flat while digital strategy grows. Content is quick to produce, knowing what to say is not.', [
    ['Copy and creative', 26, 42, 45, 'Drafts ads, emails and posts in many versions.', 'You find the idea that makes it worth reading.'],
    ['Campaign reporting', 14, 50, 38, 'Pulls the data together and describes what changed.', 'You explain what to do next.'],
    ['Running ads', 16, 38, 42, 'Adjusts bids and audiences and runs tests.', 'You set the goal and check that the algorithm serves it.'],
    ['Customer insight', 14, 18, 52, 'Sorts through reviews and search queries.', 'You talk to people and hear why they bought.'],
    ['Strategy and positioning', 16, 7, 38, 'Compiles an overview of competitors.', 'You choose what to give up.'],
    ['Partners and agencies', 14, 5, 25, 'Prepares emails and briefing notes.', 'You build the relationship and make the deal.'],
  ], [
    ['Automating campaigns', 'AI, automation and data application', 'Tools that work together save more time than each one alone.', 'Write out the path of one post from idea to publication and hand two steps to AI.', [0, 2]],
    ['Editorial taste', 'Creative thinking', 'Average content is now endless. People notice the piece someone chose with care.', 'Take five AI drafts and cross out everything a competitor could also say.', [0]],
    ['Testing ideas', 'Analytical and systems thinking', 'With hundreds of variants available, you need an order to test them in.', 'For your next test, write down what result would change your decision.', [2, 1]],
    ['Talking to customers', 'Active listening and empathy', 'AI summarises old data. New reasons come out in conversation.', 'Call three customers and ask what happened on the day they bought.', [3, 4]],
    ['Media craft', 'Marketing and media', 'Channel know-how alone grows slowly in demand. It works best next to the skills above.', 'Choose your weakest channel and find out why it underperforms.', [2, 5]],
  ]],
];
// Tasks that may be new in each job: [name, type from the report's Table 5.1, what it could look like here].
// The type and its percentage come from the report, the wording for each job is ours.
const FRESH = {
  'Product designer': [
    ['Directing design agents', 'Direct AI agents and hybrid teams', 'You brief several agents, set their limits and decide when one has to stop and ask.'],
    ['Designing for wrong answers', 'Check and correct AI output', 'You collect the cases where the product’s AI is wrong and decide what people see then.'],
    ['Teaching AI your system', 'Build, train and feed AI tools', 'You write components and rules down so that a model can use them correctly.'],
  ],
  'Accountant': [
    ['Supervising posting agents', 'Direct AI agents and hybrid teams', 'You decide which entries an agent may post alone and which ones wait for you.'],
    ['Forecasting all month', 'Forecast, simulate and monitor', 'You run cash scenarios while the month is open, not only after it closes.'],
    ['Auditing the automation', 'Set and audit rules for AI use', 'You keep the record that shows who or what made each entry, and why.'],
  ],
  'Secondary school teacher': [
    ['Reading learning data', 'Interpret AI analysis and decide', 'You look at what a practice tool reports and choose who needs you first.'],
    ['Checking AI materials', 'Check and correct AI output', 'You catch wrong facts and odd examples before they reach the class.'],
    ['Setting class rules for AI', 'Set and audit rules for AI use', 'You agree with students and parents where AI helps and where it replaces learning.'],
  ],
  'Nurse': [
    ['Acting on early warnings', 'Interpret AI analysis and decide', 'A model flags a patient at risk. You decide whether it is real and what happens next.'],
    ['Correcting automatic notes', 'Check and correct AI output', 'You approve or fix each draft before it enters the record.'],
    ['Working beside robots', 'Operate robots and autonomous equipment', 'Delivery and lifting machines need someone who knows when to step in.'],
  ],
  'Software developer': [
    ['Running coding agents', 'Direct AI agents and hybrid teams', 'You split the work, hand it to agents and merge only what holds.'],
    ['Writing evaluations', 'Check and correct AI output', 'You build the tests that show when a model’s answer is not good enough.'],
    ['Preparing context', 'Build, train and feed AI tools', 'You keep documentation and data in a state that a model can work from.'],
  ],
  'Marketing manager': [
    ['Supervising campaign agents', 'Direct AI agents and hybrid teams', 'You set budgets and red lines, and check what the agents did overnight.'],
    ['Personal offers at scale', 'Create new offerings with AI', 'You choose which customers get something different and where it becomes intrusive.'],
    ['Guarding the brand voice', 'Check and correct AI output', 'You approve samples, notice when the tone drifts and correct the instructions.'],
  ],
};
const PRESETS = [...RAW, ...MORE].map(([title, role, near, line, tasks, skills, fresh]) => ({
  title, role, near, line,
  fresh: (fresh || FRESH[title]).map(([name, wef, text]) => ({ name, wef, text })),
  tasks: tasks.map(([name, share, auto, assist, ai, you]) => ({ name, share, auto, assist, ai, you })),
  skills: skills.map(([name, wef, why, step, links]) => ({ name, wef, why, step, tasks: links })),
}));
