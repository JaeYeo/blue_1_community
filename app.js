// Simple client-side Q&A with localStorage
(function(){
	const LS_KEY = 'dev_community_v1';

	function uid(){return 'id_' + Math.random().toString(36).slice(2,10)}

	function loadData(){
		try{const raw = localStorage.getItem(LS_KEY); return raw? JSON.parse(raw): {questions:[], answers:[]}}catch(e){console.error(e); return {questions:[], answers:[]}}
	}

	function saveData(state){localStorage.setItem(LS_KEY, JSON.stringify(state))}

	let state = loadData();

	// DOM
	const qForm = document.getElementById('question-form');
	const qTitle = document.getElementById('q-title');
	const qBody = document.getElementById('q-body');
	const qAuthor = document.getElementById('q-author');
	const feed = document.getElementById('questions-feed');
	const topQs = document.getElementById('top-questions');
	const topAs = document.getElementById('top-answers');

	// render
	function render(){
		renderFeed();
		renderTopLists();
	}

	function renderFeed(){
		feed.innerHTML = '';
		const qs = [...state.questions].sort((a,b)=> b.score - a.score || new Date(b.created) - new Date(a.created));
		if(qs.length===0){feed.innerHTML = '<p class="small">등록된 질문이 없습니다.</p>';return}
		qs.forEach(q=>{
			const el = document.createElement('div'); el.className='question-card';
			const title = document.createElement('h3'); title.className='q-title'; title.textContent = q.title;
			const meta = document.createElement('div'); meta.className='q-meta'; meta.textContent = `작성자: ${q.author||'익명'} · ${new Date(q.created).toLocaleString()}`;
			const body = document.createElement('div'); body.textContent = q.body; body.style.whiteSpace='pre-wrap'; body.style.margin='8px 0';
			const actions = document.createElement('div'); actions.className='actions';
			const vote = document.createElement('button'); vote.className='vote'; vote.innerHTML = `▲ ${q.score}`;
			vote.onclick = ()=>{ q.score+=1; saveData(state); render(); }
			const addAnswerBtn = document.createElement('button'); addAnswerBtn.className='btn'; addAnswerBtn.textContent='답변 달기';
			addAnswerBtn.onclick = ()=>{ showAnswerForm(q.id, el) };
			actions.appendChild(vote); actions.appendChild(addAnswerBtn);

			el.appendChild(title); el.appendChild(meta); el.appendChild(body); el.appendChild(actions);

			// answers
			const answers = state.answers.filter(a=> a.questionId===q.id).sort((a,b)=> b.score - a.score || new Date(b.created)-new Date(a.created));
			const aList = document.createElement('div'); aList.className='answer-list';
			answers.forEach(a=>{
				const aEl = document.createElement('div'); aEl.className='answer';
				const aMeta = document.createElement('div'); aMeta.className='small'; aMeta.textContent = `${a.author||'익명'} · ${new Date(a.created).toLocaleString()}`;
				const aBody = document.createElement('div'); aBody.textContent = a.body; aBody.style.whiteSpace='pre-wrap';
				const aActions = document.createElement('div'); aActions.className='actions';
				const aVote = document.createElement('button'); aVote.className='vote'; aVote.innerHTML = `▲ ${a.score}`;
				aVote.onclick = ()=>{ a.score+=1; saveData(state); render(); }
				const del = document.createElement('button'); del.className='btn'; del.textContent='삭제'; del.onclick = ()=>{ if(confirm('삭제하시겠습니까?')){ state.answers = state.answers.filter(x=>x.id!==a.id); saveData(state); render(); }}
				aActions.appendChild(aVote); aActions.appendChild(del);
				aEl.appendChild(aMeta); aEl.appendChild(aBody); aEl.appendChild(aActions);
				aList.appendChild(aEl);
			});

			el.appendChild(aList);
			feed.appendChild(el);
		});
	}

	function showAnswerForm(questionId, container){
		// avoid duplicate forms
		if(container.querySelector('.answer-form')) return;
		const f = document.createElement('div'); f.className='answer-form';
		const ta = document.createElement('textarea'); ta.rows=4; ta.placeholder='답변 내용을 입력하세요'; ta.style.width='100%'; ta.style.marginTop='8px';
		const name = document.createElement('input'); name.type='text'; name.placeholder='닉네임 (선택)'; name.style.width='60%'; name.style.marginTop='8px';
		const row = document.createElement('div'); row.className='form-row';
		const submit = document.createElement('button'); submit.className='btn primary'; submit.textContent='답변 등록';
		submit.onclick = ()=>{ const body = ta.value.trim(); if(!body){alert('답변을 입력하세요'); return;} const ans = {id:uid(), questionId, body, author:name.value.trim(), score:0, created:new Date().toISOString()}; state.answers.push(ans); saveData(state); render(); }
		const cancel = document.createElement('button'); cancel.className='btn'; cancel.textContent='취소'; cancel.onclick=()=>{ f.remove() }
		row.appendChild(name); row.appendChild(submit); row.appendChild(cancel);
		f.appendChild(ta); f.appendChild(row);
		container.appendChild(f);
	}

	qForm.onsubmit = (e)=>{
		e.preventDefault();
		const title = qTitle.value.trim(); const body = qBody.value.trim();
		if(!title || !body) return alert('제목과 내용을 입력하세요');
		const q = {id:uid(), title, body, author: qAuthor.value.trim(), score:0, created:new Date().toISOString()};
		state.questions.push(q); saveData(state); qForm.reset(); render();
	}

	function renderTopLists(){
		// top questions by score
		const topQ = [...state.questions].sort((a,b)=> b.score - a.score || new Date(b.created)-new Date(a.created)).slice(0,5);
		topQs.innerHTML='';
		topQ.forEach(q=>{ const li = document.createElement('li'); li.textContent = `${q.title} (${q.score})`; topQs.appendChild(li) })

		// top answers by score
		const topA = [...state.answers].sort((a,b)=> b.score - a.score || new Date(b.created)-new Date(a.created)).slice(0,5);
		topAs.innerHTML='';
		topA.forEach(a=>{ const li = document.createElement('li'); const q = state.questions.find(x=>x.id===a.questionId); li.textContent = `${(a.body.length>60? a.body.slice(0,57)+'...':a.body)} — ${q? q.title : '연관 질문 없음'} (${a.score})`; topAs.appendChild(li) })
	}

	// initial sample data if empty
	if(state.questions.length===0){
		state.questions.push({id:uid(), title:'React에서 상태관리를 어떻게 하나요?', body:'컴포넌트 간 상태를 어떻게 효율적으로 관리할 수 있을까요? Context와 Redux 차이가 궁금합니다.', author:'관리자', score:3, created:new Date().toISOString()});
		state.questions.push({id:uid(), title:'비동기 함수에서 에러 처리는?', body:'async/await 사용 시 예외 처리를 권장하는 패턴이 있나요?', author:'devkim', score:2, created:new Date().toISOString()});
		state.answers.push({id:uid(), questionId:state.questions[0].id, body:'간단한 앱이면 Context, 복잡하면 Redux를 고려하세요.', author:'tester', score:4, created:new Date().toISOString()});
		saveData(state);
	}

	render();
})();
