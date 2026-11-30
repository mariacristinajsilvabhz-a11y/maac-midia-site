(() => {
  const panel = document.querySelector('#briefing');
  if (!panel) return;
  const form = panel.querySelector('form');
  const field = form.querySelector('fieldset');
  const back = form.querySelector('#brief-back');
  const next = form.querySelector('#brief-next');
  const progress = form.querySelector('#brief-progress');
  const error = form.querySelector('[role="alert"]');
  const answers = new Map();
  const steps = [
    { key: 'name', title: 'Como você se chama?', auto: 'name' },
    { key: 'brand', title: 'Qual é o nome da empresa?', auto: 'organization' },
    { key: 'sector', title: 'Em que área vocês atuam?', hint: 'Ex.: confeitaria, educação, moda' },
    { key: 'stage', title: 'Em que momento está o negócio?', options: ['Começando', 'Em operação', 'Expandindo', 'Mudando de direção'] },
    { key: 'challenge', title: 'O que mais precisa de atenção hoje?', hint: 'Conte o que está travando o negócio.' },
    { key: 'services', title: 'Onde a MAAC pode ajudar?', multi: true, options: ['Site ou sistema', 'Redes sociais', 'Identidade visual', 'Campanha', 'Design gráfico', 'Foto ou vídeo', 'Quero orientação'] },
    { key: 'web', for: 'Site ou sistema', title: 'O que as pessoas precisam fazer no site ou sistema?', hint: 'Ex.: pedir orçamento, agendar ou acompanhar pedidos' },
    { key: 'social', for: 'Redes sociais', title: 'Em quais redes você quer trabalhar?', multi: true, options: ['Instagram', 'TikTok', 'LinkedIn', 'Facebook', 'Outras', 'Quero orientação'] },
    { key: 'goal', title: 'O que você quer alcançar com o projeto?', hint: 'Ex.: receber mais pedidos de orçamento' },
    { key: 'assets', title: 'O que sua marca já tem?', multi: true, options: ['Identidade visual', 'Site', 'Redes sociais', 'Ainda nada'] },
    { key: 'refs', title: 'Tem uma referência de que gosta?', hint: 'Nome, link ou estilo (opcional)', optional: true },
    { key: 'time', title: 'Qual é o prazo desejado?', hint: 'Uma data, um período ou “a definir”' },
    { key: 'budget', title: 'Qual investimento está nos planos?', options: ['Até R$ 1 mil', 'R$ 1 mil a R$ 3 mil', 'R$ 3 mil a R$ 10 mil', 'Acima de R$ 10 mil', 'Ainda não sei'] },
    { key: 'contact', title: 'Como podemos te retornar?', hint: 'Seu WhatsApp com DDD ou e-mail' }
  ];
  const route = () => steps.filter(step => !step.for || answers.get('services')?.includes(step.for));
  const summary = () => route().filter(step => answers.get(step.key)?.length)
    .map(step => step.title + '\n' + [answers.get(step.key)].flat().join(', ')).join('\n\n');
  let index = 0;
  function render(focus = true) {
    const path = route();
    const step = path[index];
    field.replaceChildren();
    error.textContent = '';
    const legend = document.createElement('legend');
    legend.textContent = step?.title || 'Confira seu briefing';
    legend.tabIndex = -1;
    field.append(legend);
    progress.textContent = step ? 'Etapa ' + (index + 1) + ' de ' + path.length : 'Resumo do projeto';
    back.hidden = index === 0;
    next.textContent = step ? 'Continuar' : 'Abrir no WhatsApp';
    if (!step) {
      const review = document.createElement('p');
      review.className = 'brief-review';
      review.textContent = summary();
      field.append(review);
    } else if (step.options) {
      for (const option of step.options) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = step.multi ? 'checkbox' : 'radio';
        input.name = step.key;
        input.value = option;
        input.checked = (answers.get(step.key) || []).includes(option);
        if (step.key === 'assets') input.onchange = () => {
          if (!input.checked) return;
          for (const other of field.querySelectorAll('input')) {
            if (other !== input && (option === 'Ainda nada' || other.value === 'Ainda nada')) other.checked = false;
          }
        };
        label.append(input, option);
        field.append(label);
      }
    } else {
      const input = document.createElement('input');
      input.type = 'text';
      input.name = step.key;
      input.maxLength = 180;
      input.autocomplete = step.auto || 'off';
      input.setAttribute('aria-label', step.title);
      input.placeholder = step.hint || '';
      input.value = answers.get(step.key) || '';
      field.append(input);
    }
    if (focus) legend.focus();
  }
  function save(step) {
    const values = new FormData(form).getAll(step.key);
    answers.set(step.key, step.options ? values : (values[0] || '').trim());
  }
  back.onclick = () => {
    const step = route()[index];
    if (step) save(step);
    index--;
    render();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const step = route()[index];
    if (!step) {
      window.open(waLink('Olá, MAAC! Segue o briefing do projeto.\n\n' + summary()), '_blank', 'noopener');
      return;
    }
    save(step);
    const answer = answers.get(step.key);
    if (!step.optional && !answer.length) {
      error.textContent = step.options ? 'Escolha uma opção para continuar.' : 'Preencha este campo para continuar.';
      field.querySelector('input').focus();
      return;
    }
    if (step.key === 'contact' && !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answer) || (/^[+\d ().-]+$/.test(answer) && /^\d{10,15}$/.test(answer.replace(/\D/g, ''))))) {
      error.textContent = 'Informe um e-mail ou telefone com DDD.';
      field.querySelector('input').focus();
      return;
    }
    index++;
    render();
  };
  render(false);
  panel.hidden = false;
})();
