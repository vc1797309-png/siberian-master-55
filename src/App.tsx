import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, MapPin, Menu, Search, Ruler, MessageCircle, Send } from 'lucide-react';
import { businessConfig, calculatorConfig, priceList } from './config';

type HomeType = 'Новостройка (черновая / white box)' | 'Вторичное жильё (с демонтажем)';
type Tariff = keyof typeof calculatorConfig.tariffs;
type Project = { id: number; title: string; layout: string; area: number; duration: number; workEstimate: number; stages: string[]; category: 'Под ключ' | 'Чистовая' | 'Черновая'; image: string; alt: string; };

const projects: Project[] = [
  { id: 1, title: 'ЖК Кузьминки', layout: '2-комнатная квартира', area: 62, duration: 48, workEstimate: 899000, stages: ['Черновая подготовка', 'Инженерия', 'Чистовая отделка'], category: 'Под ключ', image: 'images/work-1.webp', alt: 'Демонстрационный пример ванной комнаты после ремонта' },
  { id: 2, title: 'Иртышская Набережная', layout: '3-комнатная квартира', area: 84, duration: 65, workEstimate: 1839600, stages: ['Подготовка поверхностей', 'Электрика и сантехника', 'Чистовая отделка'], category: 'Чистовая', image: 'images/work-2.webp', alt: 'Демонстрационный пример спальни после чистовой отделки' },
  { id: 3, title: 'ЖК Прибрежный', layout: 'Студия', area: 36, duration: 28, workEstimate: 280800, stages: ['Подготовка', 'Сантехнический узел', 'Отделочные работы'], category: 'Черновая', image: 'images/work-3.webp', alt: 'Демонстрационный пример аккуратно выполненных инженерных работ' },
];
const filters = ['Все примеры', 'Под ключ', 'Чистовая', 'Черновая'] as const;
const trustItems = [
  ['01', 'Смета фиксируется', 'Согласуем состав и стоимость до старта. Дополнительные работы — только после вашего одобрения.'],
  ['02', 'Оплата по этапам', 'Четыре платежа после приёмки каждого этапа. Не просим оплатить работу заранее.'],
  ['03', 'Фотоотчёт каждые 3 дня', 'Показываем ход ремонта, материалы и промежуточный результат — даже если вы не на объекте.'],
  ['04', 'Гарантия 3 года', 'Закрепляем обязательства в договоре и остаёмся на связи после сдачи квартиры.'],
];
const stages = [
  ['01 / Подготовка', 'Договор и смета', 'Обмер, состав работ, сроки и сумма фиксируются до начала.'],
  ['02 / Черновой', 'Основа и инженерия', 'Принимаете скрытые коммуникации и подготовленные поверхности.'],
  ['03 / Чистовой', 'Отделка помещений', 'Контролируете материалы, качество и готовность комнат.'],
  ['04 / Сдача', 'Финальная приёмка', 'Проверяете чек-лист, получаете документы и гарантию.'],
];
const faqs = [
  ['Смета точно не изменится во время ремонта?', 'Стоимость согласованных работ фиксируем в договоре. Если вы захотите изменить проект или появится неучтённая работа, сначала покажем расчёт и получим ваше согласие — без скрытых доплат.'],
  ['Как устроена поэтапная оплата?', 'Всего четыре платежа: после согласования подготовки, чернового этапа, чистовой отделки и итоговой приёмки. Каждый следующий платёж — после того, как вы приняли предыдущий этап.'],
  ['Вы работаете в новых районах Омска?', 'Да, выезжаем на замер в Кузьминки, Прибрежный, Зелёную Реку, Амур-2 и другие районы Омска. Стоимость и возможность выезда уточним при согласовании замера.'],
  ['Что входит в бесплатный замер?', 'Специалист измерит помещения, обсудит ваши задачи и подготовит ориентир по работам. Замер ни к чему не обязывает; итоговая смета составляется после уточнения объёма и материалов.'],
  ['Можно ли заказать только часть работ?', 'Да. Можно обсудить отдельный этап — например, черновую подготовку или чистовую отделку. Состав и цену такого объёма согласуем отдельно.'],
  ['Когда можно начать?', 'Дата старта зависит от загрузки команды, готовности квартиры и поставки материалов. После замера назовём реалистичный график и закрепим его в договоре.'],
];
const rub = (value: number) => `${Math.round(value).toLocaleString('ru-RU')} ₽`;
const formatK = (value: number) => `${(value / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} тыс. ₽`;
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

function chatLinks(text: string) {
  const encoded = encodeURIComponent(text);
  const whatsapp = businessConfig.whatsappNumber
    ? `https://wa.me/${businessConfig.whatsappNumber.replace(/\D/g, '')}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
  const telegram = businessConfig.telegramHandle
    ? `https://t.me/${businessConfig.telegramHandle.replace(/^@/, '')}?text=${encoded}`
    : `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encoded}`;
  return { whatsapp, telegram };
}

function App() {
  const [homeType, setHomeType] = useState<HomeType>('Новостройка (черновая / white box)');
  const [tariff, setTariff] = useState<Tariff>('Капитальный под ключ');
  const [area, setArea] = useState(calculatorConfig.area.initial);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>('Все примеры');
  const [priceTab, setPriceTab] = useState<keyof typeof priceList>('Черновые работы');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const addonCost = calculatorConfig.addOns.filter((item) => selectedAddons.includes(item.id)).reduce((sum, item) => sum + item.rate * area, 0);
  const materialsSavings = selectedAddons.includes('materials')
    ? area * calculatorConfig.materialBudgetPerSqm * calculatorConfig.materialDiscountRate
    : 0;
  const homeMultiplier: Record<HomeType, number> = {
    'Новостройка (черновая / white box)': 1,
    'Вторичное жильё (с демонтажем)': 1.12,
  };
  const estimate = Math.round((area * calculatorConfig.tariffs[tariff].rate * homeMultiplier[homeType] + addonCost) / 1000) * 1000;
  const duration = Math.max(25, Math.round(area * calculatorConfig.tariffs[tariff].daysPerSqm));
  const range = calculatorConfig.estimateRange;
  const estimateMessage = `Здравствуйте! Рассматриваю ремонт квартиры в Омске. Расчёт-ориентир: ${area} м², ${homeType.toLowerCase()}, тариф «${tariff}», ориентировочно ${rub(estimate - estimate * range)}–${rub(estimate + estimate * range)}, срок около ${duration} дней. Хочу обсудить бесплатный замер и точную смету.`;
  const chats = chatLinks(estimateMessage);
  const shownProjects = projects.filter((project) => filter === 'Все примеры' || project.category === filter);
  const shownPrices = useMemo(() => (priceList[priceTab] as [string, string, number][]).filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase())), [priceTab, query]);

  function toggleAddon(id: string) {
    setSelectedAddons((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <main>
      <header className="topbar">
        <div className="container topbar-inner">
          <a href="#top" className="brand" aria-label="Сибирский Мастер 55 — на главную">
            <span className="brand-mark">СМ<br />55</span>
            <span className="brand-name">Сибирский Мастер 55<span className="brand-note">Ремонт квартир · Омск</span></span>
          </a>
          <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`} aria-label="Основная навигация">
            <a href="#calculator" onClick={() => setMenuOpen(false)}>Калькулятор</a>
            <a href="#projects" onClick={() => setMenuOpen(false)}>Примеры</a>
            <a href="#process" onClick={() => setMenuOpen(false)}>Как работаем</a>
            <a href="#prices" onClick={() => setMenuOpen(false)}>Цены</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>Вопросы</a>
          </nav>
          <div className="nav-contact"><MapPin size={15} /><span>Омск<br /><strong>{businessConfig.phone || 'Замер бесплатно'}</strong></span></div>
          <button className="menu-button" type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Menu size={21} /></button>
        </div>
      </header>

      <section className="hero" id="top">
          <div className="hero-image" role="img" aria-label="Современная квартира в Омске после ремонта в тёплых нейтральных тонах" style={{ backgroundImage: `linear-gradient(90deg,#1e293b 0%,rgba(30,41,59,.38) 35%,rgba(15,23,42,.12) 100%), linear-gradient(0deg,rgba(15,23,42,.5),transparent 48%), url("${assetUrl('images/hero-remont.webp')}")` }} />
        <div className="container hero-inner">
          <div className="hero-copy fade-in">
            <div className="hero-kicker">Ремонт с понятным планом</div>
            <h1>Ремонт квартир под ключ в Омске <em>с фиксированной сметой</em> и поэтапной оплатой</h1>
            <p className="hero-sub">Работаем в новостройках Кузьминок, Прибрежного, Зелёной Реки и Амур-2, а также во вторичном фонде. Без предоплаты за работы: платите после приёмки каждого этапа.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#calculator">Рассчитать стоимость <ArrowRight size={16} /></a>
              <a className="button button-outline" href="#contact">Записаться на бесплатный замер <Ruler size={15} /></a>
            </div>
            <div className="hero-proof"><span><i />Смета до начала работ</span><span><i />4 этапа приёмки</span><span><i />Гарантия по договору</span></div>
          </div>
        </div>
        <div className="hero-stamp" aria-label="Работаем в Омске"><b>55</b><small>Омск и новые районы</small></div>
      </section>

      <div className="ticker"><span>Омск</span> Понятный ремонт без сюрпризов <span>◆</span> Оплата после приёмки <span>◆</span> Смета на берегу</div>

      <section className="section">
        <div className="container intro-grid">
          <div><div className="eyebrow">Больше ясности — меньше тревоги</div><h2 className="intro-title">Каждый этап понятен. Каждая сумма согласована.</h2></div>
          <div className="intro-copy">
            <p>Ремонт не должен превращаться в бесконечные звонки и внезапные расходы. Мы начинаем с замера и подробного плана, показываем прогресс и сдаём работу поэтапно.</p>
            <p><strong>Вы знаете, что происходит в квартире и за что платите.</strong> Команда работает в Омске, а все договорённости остаются в смете и договоре.</p>
            <div className="stats"><div className="stat"><strong>4 этапа</strong><span>приёмки и оплаты</span></div><div className="stat"><strong>3 дня</strong><span>между фотоотчётами</span></div><div className="stat"><strong>3 года</strong><span>гарантия на работы</span></div></div>
          </div>
        </div>
      </section>

      <section className="section calculator" id="calculator">
        <div className="container">
          <div className="section-head"><div><div className="eyebrow">Планируем бюджет</div><h2>Прикиньте масштаб работ</h2></div><p>Это предварительный ориентир, не оферта и не официальная смета. Точную стоимость рассчитаем после бесплатного замера.</p></div>
          <div className="calc-layout">
            <div className="calc-form">
              <div className="field-label">Тип жилья</div>
              <div className="type-grid" role="group" aria-label="Выберите тип жилья">{(['Новостройка (черновая / white box)', 'Вторичное жильё (с демонтажем)'] as HomeType[]).map((type) => <button key={type} type="button" className={`choice ${homeType === type ? 'active' : ''}`} aria-pressed={homeType === type} onClick={() => setHomeType(type)}>{type}</button>)}</div>
              <div className="field-label">Уровень ремонта</div>
              <div className="tariff-grid" role="group" aria-label="Выберите тариф">{(Object.keys(calculatorConfig.tariffs) as Tariff[]).map((item) => <button key={item} type="button" className={`tariff ${tariff === item ? 'active' : ''}`} aria-pressed={tariff === item} onClick={() => setTariff(item)}><strong>{item}</strong><small>{rub(calculatorConfig.tariffs[item].rate)} / м² · ориентир</small></button>)}</div>
              <label htmlFor="area-range" className="field-label">Площадь <span className="area-value">{area} м²</span></label>
              <input id="area-range" data-testid="input-area-range" type="range" min={calculatorConfig.area.min} max={calculatorConfig.area.max} step={calculatorConfig.area.step} value={area} onChange={(event) => setArea(Number(event.target.value))} aria-valuetext={`${area} квадратных метров`} />
              <div className="range-ends"><span>{calculatorConfig.area.min} м²</span><span>{calculatorConfig.area.max} м²</span></div>
              <div className="addons">{calculatorConfig.addOns.map((item) => <label key={item.id} className="check-row"><input type="checkbox" checked={selectedAddons.includes(item.id)} onChange={() => toggleAddon(item.id)} aria-label={`Добавить: ${item.label}`} /><span>{item.label}<small>{item.detail}</small></span></label>)}</div>
              <p className="calc-disclaimer">Расчёт демонстрационный: ставки и сроки — редактируемые допущения, а не утверждённые цены компании. Скидка на материалы рассчитана от условного бюджета 6 500 ₽/м² и уточняется по закупке. Итог зависит от объекта, состава работ и материалов.</p>
            </div>
            <aside className="calc-result" aria-live="polite" data-testid="status-estimate">
              <div><div className="result-tag">Ваш предварительный ориентир</div><div className="result-price">{formatK(estimate)}</div><p className="result-sub">Диапазон для планирования: {formatK(estimate - estimate * range)} — {formatK(estimate + estimate * range)}</p>{materialsSavings > 0 && <p className="result-sub savings-note">Возможная скидка на материалы до 15%: {rub(materialsSavings)}*</p>}
                <div className="result-meta"><div><small>Срок работ ориентировочно</small><strong>{duration}–{duration + Math.ceil(duration * .18)} дней</strong></div><div><small>Площадь</small><strong>{area} м² · {homeType.toLowerCase()}</strong></div></div>
                <div className="gift"><strong>Бонус в тарифе:</strong> {calculatorConfig.tariffs[tariff].gift}</div>
              </div>
              <div><div className="share-actions"><a href={chats.whatsapp} target="_blank" rel="noreferrer" aria-label="Поделиться расчётом в WhatsApp"><MessageCircle size={15} /> WhatsApp</a><a href={chats.telegram} target="_blank" rel="noreferrer" aria-label="Поделиться расчётом в Telegram"><Send size={14} /> Telegram</a></div><p className="calc-disclaimer">Ссылка подготовит сообщение с вашим расчётом. Номер и аккаунт компании не указаны, так как контактные данные не предоставлены.</p></div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" id="projects">
        <div className="container">
          <div className="section-head"><div><div className="eyebrow">Омск · примеры формата работ</div><h2>От первого слоя до готового дома</h2></div><p>Подборка демонстрационных примеров. Фото и характеристики показывают формат работ, не являются подтверждёнными кейсами компании.</p></div>
          <div className="filters" role="group" aria-label="Фильтр примеров работ">{filters.map((item) => <button key={item} className={`filter ${filter === item ? 'active' : ''}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
           <div className="work-grid">{shownProjects.map((project) => <article className="project" key={project.id}><img src={assetUrl(project.image)} alt={project.alt} loading="lazy" /><div className="project-info"><div><div className="project-index">ПРИМЕР {String(project.id).padStart(2, '0')} · {project.category}</div><h3>{project.title}</h3><p>{project.layout} · {project.area} м² · {project.duration} дней</p><div className="project-details"><strong>Демо-смета работ: {rub(project.workEstimate)}</strong><span>Этапы: {project.stages.join(' · ')}</span></div></div><ArrowDownRight size={22} aria-hidden="true" /></div></article>)}</div>
          <p className="work-note">Данные проектов приведены как примеры оформления портфолио и не являются отзывами или заявлением о завершённых объектах.</p>
        </div>
      </section>

      <section className="section steps" id="process">
        <div className="container">
          <div className="section-head"><div><div className="eyebrow">Контроль на каждом шаге</div><h2>Четыре этапа. Четыре точки контроля.</h2></div><p>Идём последовательно: обсуждаем, выполняем, показываем результат и только потом переходим дальше.</p></div>
          <div className="trust-grid">{trustItems.map(([num, title, text]) => <article key={num} className="trust-item"><div className="trust-number">{num} / 04</div><h3>{title}</h3><p>{text}</p></article>)}</div>
          <div className="stage-list">{stages.map(([num, title, text]) => <article className="stage" key={num}><small>{num}</small><strong>{title}</strong><p>{text}</p></article>)}</div>
        </div>
      </section>

      <section className="section price-section" id="prices">
        <div className="container">
          <div className="section-head"><div><div className="eyebrow">Прозрачность по работам</div><h2>Ориентиры по отдельным работам</h2></div><p>Выберите раздел или найдите нужную позицию. Цены — демонстрационные допущения для интерфейса, не официальный прайс.</p></div>
          <div className="price-tools">
            <div className="tabs" role="tablist" aria-label="Разделы прайса">{(Object.keys(priceList) as (keyof typeof priceList)[]).map((tab) => <button className={`tab ${priceTab === tab ? 'active' : ''}`} type="button" role="tab" aria-selected={priceTab === tab} key={tab} onClick={() => setPriceTab(tab)}>{tab}</button>)}</div>
            <label className="search-wrap"><Search size={16} aria-hidden="true" /><input type="search" data-testid="input-price-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти работу" aria-label="Поиск по прайсу" /></label>
          </div>
          <div role="tabpanel">
            <table className="price-table"><thead><tr><th>Наименование работы</th><th>Единица</th><th>Ориентир</th></tr></thead><tbody>{shownPrices.length ? shownPrices.map(([name, unit, cost]) => <tr key={name}><td>{name}</td><td>{unit}</td><td>{rub(cost)} / {unit}</td></tr>) : <tr><td colSpan={3}>По вашему запросу ничего не найдено. Измените поисковую фразу.</td></tr>}</tbody></table>
          </div>
          <p className="price-foot">Цены указаны как демонстрационные значения и не являются предложением заключить договор. Точный расчёт зависит от состояния поверхностей, объёма, выбранных материалов и условий объекта. Условия уточняются после замера.</p>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container faq-layout">
          <div className="faq-side"><div className="eyebrow">Вопросы до старта</div><h2>Всё, что важно узнать заранее</h2><p>Если не нашли ответ — подготовьте расчёт и отправьте вопрос в удобный чат. Контакт компании можно добавить в конфигурацию.</p><a className="button button-outline" href="#calculator">Сначала рассчитать <ArrowRight size={15} /></a></div>
          <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </div>
      </section>

      <section className="container" id="contact">
        <div className="cta-band"><div><h2>Начните с замера и честного разговора о бюджете.</h2><p>Бесплатный выезд по Омску. Без обязательств и обещаний «за копейки».</p></div><a className="button button-light" href={chats.whatsapp} target="_blank" rel="noreferrer">Обсудить замер <ArrowRight size={16} /></a></div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-top"><div><a href="#top" className="brand"><span className="brand-mark">СМ<br />55</span><span className="brand-name">Сибирский Мастер 55<span className="brand-note">Ремонт квартир · Омск</span></span></a><p className="footer-copy">Локальная команда ремонта. Понятные этапы, зафиксированные договорённости и аккуратная сдача работ.</p></div>
            <nav className="footer-nav" aria-label="Навигация в подвале"><a href="#calculator">Калькулятор</a><a href="#projects">Примеры</a><a href="#process">Этапы</a><a href="#prices">Цены</a><a href="#faq">Вопросы</a></nav></div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} Сибирский Мастер 55 · Омск</span><span>Расчёты на сайте предварительные и не являются публичной офертой.</span></div>
        </div>
      </footer>
      <div className="mobile-cta"><a className="button button-primary" href="#calculator">Рассчитать ремонт <ArrowRight size={16} /></a></div>
    </main>
  );
}

export default App;
