// Generated from mobile/field/practice-core.ts
export const pieces = ['A', 'B', 'C'];
const structure = { source: 'RCSB PDB · 2HYY', url: 'https://www.rcsb.org/structure/2HYY' };
const samples = { source: 'GEO · GSE15852', url: 'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE15852' };
const trial = { source: 'PubMed · 22285168', url: 'https://pubmed.ncbi.nlm.nih.gov/22285168/' };
// Each fragment summarizes just one part of a public record. The report contains a deliberate teaching error.
export const exercises = [
    {
        id: 1, title: '共晶结构与临床证据', topic: '伊马替尼 · 2HYY', stage: 6,
        fragments: {
            A: { ...structure, text: '结构标题列出人 Abl 激酶结构域和伊马替尼。' },
            B: { ...structure, text: '结构测定采用 X 射线衍射，分辨率为 2.40 Å。' },
            C: { source: 'PubChem · CID 5291', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/5291', text: '化合物 5291 的名称为 Imatinib，即伊马替尼。' },
        },
        evidenceQuestion: '哪段资料直接说明了复合物的组成？', direct: 'A', firstRemoval: 'A',
        rationale: 'A 同时列出蛋白和配体。B 介绍测定方法，C 说明化合物的身份，单看它们都无法确定蛋白和配体的组合。',
        report: ['2HYY 中有伊马替尼。', '这份结构足以证明患者能从用药中获益。', '该结构的分辨率为 2.40 Å。'], error: 1,
        correction: '共晶结构展示分子在晶体中的相对位置。判断患者能否获益，还要核查临床研究的人群、对照和结局。',
        claims: [
            { text: '2HYY 含有人 Abl 激酶结构域。', needs: ['A'] },
            { text: '2HYY 由 X 射线衍射测得。', needs: ['B'] },
            { text: 'CID 5291 对应伊马替尼。', needs: ['C'] },
            { text: '2HYY 的配体名称与 CID 5291 的名称相符。', needs: ['A', 'C'] },
        ],
        followUp: '分辨率和原子间距离都能用 Å 表示，可以把两者写成同一项吗？',
        explanation: '分辨率描述结构数据能分辨的细节，两点间的距离则来自指定原子的坐标。只给出分辨率，无法知道某对原子的距离。',
    },
    {
        id: 2, title: '样本数与受试者人数', topic: '乳腺组织 · GSE15852', stage: 3,
        fragments: {
            A: { ...samples, text: '样本清单中共有 86 条组织样本记录。' },
            B: { ...samples, text: '平台栏列出的表达芯片编号为 GPL96。' },
            C: { ...samples, text: '研究按受试者配对，每人各有一份肿瘤组织和一份配对正常组织。' },
        },
        evidenceQuestion: '哪段资料说明了每人提供几份样本？', direct: 'C', firstRemoval: 'A',
        rationale: 'C 交代了每人提供的组织类型和数量。仅凭 A 中的记录总数或 B 中的芯片编号，无法判断样本有没有配对。',
        report: ['这批样本来自 86 名独立受试者。', '样本包含肿瘤组织和配对正常组织。', '数据来自 GPL96 平台。'], error: 0,
        correction: '同一受试者贡献两份组织。样本清单有 86 条，按研究设计合计为 43 对，对应 43 人。报告要分别标明样本数和人数。',
        claims: [
            { text: '该研究按受试者配对取样。', needs: ['C'] },
            { text: '样本清单共有 86 条记录。', needs: ['A'] },
            { text: '研究共涉及 43 名受试者。', needs: ['A', 'C'] },
            { text: '该数据集的平台编号为 GPL96。', needs: ['B'] },
        ],
        followUp: '如果只剩每种组织各 43 份的统计表，能恢复每个人的配对关系吗？',
        explanation: '两组数量相同仍无法确定谁与谁配对。需要原始样本编号和配对标识，才能把同一人的两份记录对应起来。',
    },
    {
        id: 3, title: '临床试验与数据集的来源', topic: '厄洛替尼 · EURTAC', stage: 2,
        fragments: {
            A: { source: 'GEO · GSE31625', url: 'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE31625', text: '该项目研究肺癌细胞系与肿瘤对 EGFR 抑制剂的敏感性，公开了肺癌细胞系表达数据。' },
            B: { ...trial, text: 'EURTAC 的主要研究终点是无进展生存期。' },
            C: { ...trial, text: 'EURTAC 纳入携带 EGFR 突变的晚期非小细胞肺癌患者，比较厄洛替尼和化疗。' },
        },
        evidenceQuestion: '哪段资料直接交代了临床试验的主要终点？', direct: 'B', firstRemoval: 'C',
        rationale: 'B 直接列出试验的主要终点。C 说明试验人群和分组，A 介绍独立的表达数据集。',
        report: ['EURTAC 比较了厄洛替尼和化疗。', '主要终点为无进展生存期。', 'GSE31625 是该试验的受试者表达数据。'], error: 2,
        correction: '研究主题相近，无法据此判断样本是否来自同一试验。现有资料没有提供受试者与样本的对应关系，两项研究应分开记录。',
        claims: [
            { text: 'EURTAC 以无进展生存期为主要终点。', needs: ['B'] },
            { text: 'GSE31625 收录了肺癌细胞系。', needs: ['A'] },
            { text: 'EURTAC 的对照组采用化疗。', needs: ['C'] },
            { text: 'EURTAC 在 EGFR 突变患者中以无进展生存期为主要终点。', needs: ['B', 'C'] },
        ],
        followUp: '两篇研究都提及 EGFR，哪些资料可以帮助判断它们是否使用了同一批样本？',
        explanation: '可以检查论文中的数据存放声明、数据集关联的文献和研究登记号，再查有无公开的去标识化样本对应说明。',
    },
];
// The version locks the case text and scoring rules. No account or project information travels with the code.
export function challengeCode({ exercise, removed }) {
    return 'OD1-' + exercise.id + removed;
}
export function parseChallenge(code) {
    const parts = /^OD1-?([1-9])([ABC])$/.exec(code.normalize('NFKC').trim().toUpperCase());
    if (!parts)
        return;
    const exercise = exercises.find(item => item.id === Number(parts[1]));
    if (exercise)
        return { exercise, removed: parts[2] };
}
export function assess({ exercise, removed }, answer) {
    const sourceCorrect = answer.direct === exercise.direct;
    const errorCorrect = answer.error === exercise.error;
    const statements = exercise.claims.map((claim, index) => {
        const supported = !claim.needs.includes(removed);
        const kept = answer.retained.includes(index);
        const label = supported ? (kept ? '正确' : '遗漏') : (kept ? '依据不足' : '正确');
        return { ...claim, kept, supported, correct: supported === kept, label };
    });
    const score = Number(sourceCorrect) + Number(errorCorrect) + statements.filter(row => row.correct).length;
    return { score, total: statements.length + 2, sourceCorrect, errorCorrect, statements };
}
export function noteTitle(exercise) {
    return '教学练习 · ' + exercise.topic;
}
// Existing copies are plain project notes. Match the versioned exercise code and
// score header as well as the title, so ordinary notes do not count as attempts.
export function practiceHistory(project) {
    return exercises.flatMap(exercise => (project.stages[exercise.stage - 1]?.records ?? []).flatMap(record => {
        if (record.kind !== 'note' || record.title !== noteTitle(exercise))
            return [];
        const match = /^(?:课堂练习|教学复盘)（含模拟错误，仅供(?:教学|练习)）。(?:练习|挑战)码 (OD1-\d[ABC])，答对 (\d+)\/(\d+) 项。\r?\n/.exec(record.detail);
        if (!match || parseChallenge(match[1])?.exercise.id !== exercise.id)
            return [];
        const score = Number(match[2]), total = Number(match[3]);
        if (total !== exercise.claims.length + 2 || score > total)
            return [];
        return [{ exercise, record, score, total, code: match[1] }];
    })).sort((a, b) => b.record.time - a.record.time || b.record.id.localeCompare(a.record.id));
}
export function reviewNote(project, challenge, answer) {
    const { exercise, removed } = challenge;
    const result = assess(challenge, answer);
    const detail = [
        '课堂练习（含模拟错误，仅供教学）。练习码 ' + challengeCode(challenge) + '，答对 ' + result.score + '/' + result.total + ' 项。',
        exercise.evidenceQuestion + ' 所选 ' + answer.direct + '，直接依据为 ' + exercise.direct + '。',
        '所选句子「' + exercise.report[answer.error] + '」',
        '报告中依据不足的句子「' + exercise.report[exercise.error] + '」',
        exercise.correction,
        '第二轮未提供资料 ' + removed,
        ...result.statements.map(row => row.label + ' · ' + (row.kept ? '已选' : '未选') + ' · ' + row.text + ' 所需资料 ' + row.needs.join(' 和 ')),
        ...pieces.map(id => id + ' · ' + exercise.fragments[id].text + ' ' + exercise.fragments[id].url),
    ].join('\n');
    return { project, change: { type: 'record', stage: exercise.stage, entry: { kind: 'note', title: noteTitle(exercise), detail } } };
}
