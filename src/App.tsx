import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { ArrowDownRight, ArrowRight, Check, Copy, MapPin, Menu, MessageCircle, Plus, Printer, Ruler, Search, Send, Sparkles, X } from 'lucide-react';
import { businessConfig, calculatorConfig, priceList } from './config';

type HomeType = 'Новостройка (черновая / white box)' | 'Вторичное жильё (с демонтажем)';
type Tariff = keyof typeof calculatorConfig.tariffs;
type Project = { id: number; title: string; layout: string; area: number; duration: number; workEstimate: number; stages: [string, string][]; category: 'Под ключ' | 'Чистовая' | 'Черновая'; image: string; alt: string; breakdown: [string, number][] };
type PriceRow = { key: string; name: string; unit: string; cost: number };

const projects: Project[] = [
  { id: 1, title: 'ЖК Кузьминки', layout: '2-комнатная квартира', area: 62, duration: 48, workEstimate: 899000, stages: [['Черновая подготовка', '12 дней'], ['Инженерные сети', '10 дней'], ['Чистовая отделка', '26 дней']], category: 'Под ключ', image: 'images/work-1.webp', alt: 'Демонстрационный пример ванной комнаты после ремонта', breakdown: [['Подготовка и демонтаж', 148000], ['Инженерные работы', 216000], ['Чистовая отделка', 535000] ] },
  { id: 2, title: 'Иртышская Набережная', layout: '3-комнатная квартира', area: 84, duration: 65, workEstimate: 1839600, stages: [['Подготовка поверхностей', '17 дней'], ['Электрика и сантехника', '16 дней'], ['Чистовая отделка', '32 дня']], category: 'Чистовая', image: 'images/work-2.webp', alt: 'Демонстрационный пример светлой спальни после чистовой отделки', breakdown: [['Подготовка поверхностей', 394800], ['Инженерная часть', 426000], ['Чистовая отделка', 1018800] ] },
  { id: 3, title: 'ЖК Прибрежный', layout: 'Студия', area: 36, duration: 28, workEstimate: 280800, stages: [['Подготовка', '7 дней'], ['Сантехнический узел', '8 дней'], ['Отделочные работы', '13 дней']], category: 'Черновая', image: 'images/work-3.webp', alt: 'Демонстрационный пример инженерных работ в новостройке', breakdown: [['Подготовка', 75600], ['Сантехнический узел', 68400], ['Черновые работы', 136800] ] },
  { id: 4, title: 'ЖК «Зелёная Река»', layout: '1-комнатная квартира', area: 42, duration: 39, workEstimate: 609000, stages: [['Подготовка и выравнивание', '10 дней'], ['Электрика и сантехника', '9 дней'], ['Финишная отделка', '20 дней']], category: 'Под ключ', image: 'images/work-1.webp', alt: 'Демонстрационный пример интерьера квартиры для ЖК Зелёная Река', breakdown: [['Подготовка поверхностей', 116000], ['Инженерные работы', 142000], ['Финишная отделка', 351000] ] },
];
const filters = ['Все примеры', 'Под ключ', 'Чистовая', 'Черновая'] as const;
const bookingDistricts = ['Кировский / Кузьминки', 'Прибрежный / Зелёная Река', 'Центральный / Иртышская Набережная', 'Советский / Нефтяники', 'Амур-2'];
const omksDistricts = [
  { name: 'Кировский / Левый берег', arrival: '50–70 минут', complexes: 'Кузьминки, Прибрежный, Зелёная Река', count: 12 },
  { name: 'Центральный', arrival: '40–60 минут', complexes: 'Иртышская Набережная, Центр, старый город', count: 9 },
  { name: 'Советский', arrival: '55–75 минут', complexes: 'Нефтяники, Заозёрный, городок Нефтяников', count: 8 },
  { name: 'Октябрьский', arrival: '60–80 минут', complexes: 'Московка, ПО «Полёт», Чкаловский', count: 6 },
  { name: 'Ленинский', arrival: '50–70 минут', complexes: 'Амур-2, Привокзальный, Московка-2', count: 7 },
];
const trustItems = [
  ['01', 'Смета фиксируется', 'Согласуем состав и стоимость до старта. Дополнительные работы — только после вашего одобрения.'],
  ['02', 'Оплата по этапам', 'Четыре платежа после приёмки каждого этапа. Не просим оплатить работу заранее.'],
  ['03', 'Фотоотчёт каждые 3 дня', 'Показываем ход ремонта, материалы и промежуточный результат — даже если вы не на объекте.'],
  ['04', 'Гарантия по договору', 'Условия гарантии и обязательства фиксируются в договоре до начала работ.'],
];
const stages = [
  ['01 / Подготовка', 'Договор и смета', 'Обмеряем помещения, согласуем бюджет, адрес доставки материалов и правила дома.'],
  ['02 / Черновой', 'Основа и инженерия', 'Планируем шумные работы с учётом правил тишины Омской области; принимаете скрытые коммуникации и поверхности.'],
  ['03 / Чистовой', 'Отделка помещений', 'Контролируете материалы, качество и готовность комнат.'],
  ['04 / Сдача', 'Финальная приёмка', 'Проверяем чек-лист, согласуем вывоз строительного мусора и передаём документы.'],
];
const faqs = [
  ['Как учитываете правила тишины в Омске?', 'Шумные работы планируем в разрешённые часы по действующим правилам Омской области и правилам конкретного дома. До начала уточняем ограничения у управляющей компании и предупреждаем соседей, если это предусмотрено.'],
  ['Кто закупает и доставляет материалы?', 'Сверяем ведомость и бюджет, затем помогаем собрать заказ в Лемана ПРО или Бауцентре. Согласуем замены заранее, организуем доставку до подъезда или квартиры и проверяем комплектность при приёмке.'],
  ['Как вывозится строительный мусор?', 'Мешки и крупный мусор не оставляем у контейнерной площадки. Вывоз и утилизацию обсуждаем по объёму заранее; стоимость отдельной услуги включается в план только после согласования.'],
  ['Нужно ли ждать усадку новостройки на Левом берегу?', 'Универсального срока для всех домов нет. До выбора отделки уточняем дату ввода, рекомендации застройщика и состояние конструкций; при необходимости предлагаем решения, которые допускают возможные подвижки.'],
  ['Что важно учесть в панельном доме 97-й серии?', 'Сначала уточняем планировку и конструктив конкретного дома. Перенос перегородок, штробление и вмешательство в несущие конструкции нельзя закладывать без проверки допустимости и согласований.'],
  ['Чем ремонт старого фонда отличается от новостройки?', 'Перед сметой проверяем состояние основания, электрики, сантехники и существующих слоёв отделки. Неизвестные участки фиксируем как отдельный риск, а дополнительные работы согласуем после осмотра.'],
  ['Смета точно не изменится во время ремонта?', 'Стоимость согласованных работ фиксируем в смете. Если меняется проект или обнаруживается неучтённая работа, сначала показываем расчёт и получаем ваше согласие — без скрытых доплат.'],
  ['Вы работаете в новых районах Омска?', 'Концепт предусматривает замер в Кузьминках, Прибрежном, Зелёной Реке, Амуре-2, Нефтяниках, у Иртышской Набережной и в Центре. Конкретный адрес и возможность выезда согласуются отдельно.'],
  ['Что входит в бесплатный замер?', 'Обсуждение задач и обмер помещений. После него можно подготовить ориентир по работам; замер не обязывает заключать договор.'],
  ['Можно заказать только часть работ?', 'Да, можно обсудить отдельный этап — например, черновую подготовку, электрику или чистовую отделку. Состав и график согласуются отдельно.'],
  ['Когда можно начать?', 'Старт зависит от готовности квартиры, поставки материалов и графика команды. После замера можно согласовать реалистичный календарный план.'],
];
const rub = (value: number) => `${Math.round(value).toLocaleString('ru-RU')} ₽`;
const formatK = (value: number) => `${(value / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} тыс. ₽`;
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;
function nextOmskVisit() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Omsk', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const day = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + 2));
  return new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Omsk', weekday: 'long', day: 'numeric', month: 'long' }).format(day);
}

function DialogBox({ open, onClose, children, wide = false, label }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
    const cancel = (event: Event) => { event.preventDefault(); onCloseRef.current(); };
    node.addEventListener('cancel', cancel);
    return () => {
      node.removeEventListener('cancel', cancel);
      if (node.open) node.close();
    };
  }, [open]);
  return <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} aria-label={label} onClick={(event) => { if (event.target === ref.current) onClose(); }}>{children}</dialog>;
}

function formatPhone(value: string) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (digits.startsWith('7')) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  const a = digits.slice(0, 3);
  const b = digits.slice(3, 6);
  const c = digits.slice(6, 8);
  const d = digits.slice(8, 10);
  return `+7${a ? ` (${a}` : ''}${a.length === 3 ? ')' : ''}${b ? ` ${b}` : ''}${c ? `-${c}` : ''}${d ? `-${d}` : ''}`;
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
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('+7');
  const [bookingDistrict, setBookingDistrict] = useState('');
  const [bookingContact, setBookingContact] = useState('Звонок');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [previewKind, setPreviewKind] = useState('');
  const [copied, setCopied] = useState(false);
  const [pickedPrices, setPickedPrices] = useState<Record<string, number>>({});
  const [beforeAfter, setBeforeAfter] = useState(52);
  const [selectedDistrict, setSelectedDistrict] = useState(omksDistricts[0].name);

  const addonCost = calculatorConfig.addOns.filter((item) => selectedAddons.includes(item.id)).reduce((sum, item) => sum + item.rate * area, 0);
  const materialsSavings = selectedAddons.includes('materials') ? area * calculatorConfig.materialBudgetPerSqm * calculatorConfig.materialDiscountRate : 0;
  const homeMultiplier: Record<HomeType, number> = { 'Новостройка (черновая / white box)': 1, 'Вторичное жильё (с демонтажем)': 1.12 };
  const estimate = Math.round((area * calculatorConfig.tariffs[tariff].rate * homeMultiplier[homeType] + addonCost) / 1000) * 1000;
  const duration = Math.max(25, Math.round(area * calculatorConfig.tariffs[tariff].daysPerSqm));
  const range = calculatorConfig.estimateRange;
  const selectedAddOnNames = calculatorConfig.addOns.filter((item) => selectedAddons.includes(item.id)).map((item) => `${item.label} — ${item.rate ? rub(item.rate * area) : `возможная экономия до ${rub(materialsSavings)}`}`);
  const addOnMessage = selectedAddOnNames.length ? selectedAddOnNames.join('; ') : 'не выбраны';
  const estimateMessage = `Здравствуйте! Рассматриваю ремонт квартиры в Омске. Расчёт-ориентир: ${area} м², ${homeType.toLowerCase()}, тариф «${tariff}», ориентировочно ${rub(estimate - estimate * range)}–${rub(estimate + estimate * range)}, срок около ${duration} дней. Дополнения: ${addOnMessage}. Хочу обсудить бесплатный замер и точную смету.`;
  const currentDistrict = omksDistricts.find((district) => district.name === selectedDistrict) ?? omksDistricts[0];
  const visitDate = nextOmskVisit();
  const printedDate = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Omsk', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const shownProjects = projects.filter((project) => filter === 'Все примеры' || project.category === filter);
  const shownPrices: PriceRow[] = useMemo(() => (priceList[priceTab] as [string, string, number][]).filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase())).map(([name, unit, cost]) => ({ key: `${priceTab}-${name}`, name, unit, cost })), [priceTab, query]);
  const priceCatalog = useMemo(() => new Map<string, number>(Object.entries(priceList).flatMap(([section, rows]) => (rows as [string, string, number][]).map(([name, , cost]) => [`${section}-${name}`, cost]))), []);
  const pickedEntries = Object.entries(pickedPrices).filter(([, quantity]) => quantity > 0);
  const pickedCount = pickedEntries.reduce((total, [, quantity]) => total + quantity, 0);
  const pickedTotal = pickedEntries.reduce((total, [key, quantity]) => total + (priceCatalog.get(key) ?? 0) * quantity, 0);
  const closeBooking = () => setBookingOpen(false);
  const closeProject = () => setActiveProject(null);
  const closePreview = () => { setPreviewText(''); setCopied(false); };
  const miniEstimateMessage = pickedEntries.map(([key, quantity]) => {
    const row = Object.entries(priceList).flatMap(([section, rows]) => (rows as [string, string, number][]).map(([name, unit, cost]) => ({ key: `${section}-${name}`, name, unit, cost }))).find((item) => item.key === key);
    return row ? `${row.name} — ${quantity} ${row.unit} × ${rub(row.cost)} = ${rub(row.cost * quantity)}` : '';
  }).filter(Boolean).join('\n');

  useEffect(() => { if (bookingOpen) setBookingComplete(false); }, [bookingOpen]);

  function toggleAddon(id: string) {
    setSelectedAddons((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  function openPreview(kind: string, text: string) {
    setPreviewKind(kind);
    setPreviewText(text);
    setCopied(false);
  }
  function togglePrice(item: PriceRow) {
    setPickedPrices((current) => {
      const next = { ...current };
      if (next[item.key]) delete next[item.key];
      else next[item.key] = 1;
      return next;
    });
  }
  function changePriceQuantity(key: string, amount: number) {
    setPickedPrices((current) => {
      const next = { ...current };
      const quantity = Math.max(0, (next[key] ?? 1) + amount);
      if (quantity === 0) delete next[key];
      else next[key] = quantity;
      return next;
    });
  }
  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(previewText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingComplete(true);
  }

  return (
    <main>
      <div className="demo-bar"><div className="container demo-bar-inner"><span>Демо-концепт для ниши ремонта квартир в Омске · Адаптирую под ваш бизнес за 4–5 дней</span><div className="demo-actions"><a className="demo-phone" href={`tel:${businessConfig.developerPhone.replace(/[^\d+]/g, '')}`}>{businessConfig.developerPhone}</a><button type="button" onClick={() => setFeaturesOpen(true)}><Sparkles size={13} /> Что внутри (фишки)</button><a href="https://developer-omsk.ru/#contacts" target="_blank" rel="noreferrer">Заказать такой сайт <ArrowRight size={12} /></a></div></div></div>
      <header className="topbar">
        <div className="container topbar-inner">
          <a href="#top" className="brand" aria-label="Сибирский Мастер 55 — на главную" data-testid="link-home">
            <span className="brand-mark">СМ<br />55</span><span className="brand-name">Сибирский Мастер 55<span className="brand-note">Ремонт квартир · Омск</span></span>
          </a>
          <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`} aria-label="Основная навигация">
            <a href="#calculator" onClick={() => setMenuOpen(false)}>Калькулятор</a><a href="#projects" onClick={() => setMenuOpen(false)}>Примеры</a><a href="#process" onClick={() => setMenuOpen(false)}>Как работаем</a><a href="#prices" onClick={() => setMenuOpen(false)}>Цены</a><a href="#faq" onClick={() => setMenuOpen(false)}>Вопросы</a>
          </nav>
          <div className="nav-contact"><MapPin size={15} /><a href={`tel:${businessConfig.phone.replace(/[^\d+]/g, '')}`}><strong>{businessConfig.phone}</strong><small>Замер по Омску · 0 ₽</small></a></div>
          <div className="nav-social" aria-label="Контакты и публикация концепта"><a href={`https://wa.me/${businessConfig.whatsappNumber}`} aria-label={`Написать разработчику в WhatsApp: ${businessConfig.developerPhone}`} title="WhatsApp — написать разработчику"><MessageCircle size={15} /></a><a href={`https://t.me/share/url?url=${encodeURIComponent('https://developer-omsk.ru/#contacts')}&text=${encodeURIComponent('Концепт сайта по ремонту квартир в Омске — Сибирский Мастер 55')}`} aria-label="Поделиться концептом в Telegram" title="Поделиться концептом в Telegram"><Send size={14} /></a></div>
          <button className="menu-button" type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} data-testid="button-menu"><Menu size={21} /></button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-image" role="img" aria-label="Современная квартира в Омске после ремонта в тёплых нейтральных тонах" style={{ backgroundImage: `linear-gradient(90deg,#222d3b 0%,rgba(34,45,59,.38) 35%,rgba(15,23,42,.12) 100%), linear-gradient(0deg,rgba(15,23,42,.5),transparent 48%), url("${assetUrl('images/hero-remont.webp')}")` }} />
        <div className="container hero-inner"><div className="hero-copy fade-in">
          <div className="hero-kicker">Ремонт с понятным планом</div>
          <h1>Ремонт квартир под ключ в Омске <em>с фиксированной сметой</em> и поэтапной оплатой</h1>
          <p className="hero-sub">Работаем в новостройках Кузьминок, Прибрежного, Зелёной Реки и Амур-2, а также во вторичном фонде. Без предоплаты за работы: платите после приёмки каждого этапа.</p>
          <div className="hero-actions"><button className="button button-primary" type="button" onClick={() => setBookingOpen(true)}>Записаться на бесплатный замер <Ruler size={15} /></button><a className="button button-outline" href="#calculator">Рассчитать стоимость <ArrowRight size={16} /></a></div>
          <div className="hero-proof"><span><i />Смета до начала работ</span><span><i />4 этапа приёмки</span><span><i />Замер по Омску · 0 ₽</span></div>
        </div></div>
        <div className="hero-stamp" aria-label="Работаем в Омске"><b>55</b><small>Омск и новые районы</small></div>
      </section>

      <div className="ticker" aria-label="Преимущества"><span>ОМСК</span><b>Понятный ремонт без сюрпризов</b><span>◆</span><b>Оплата после приёмки</b><span>◆</span><b>Смета на берегу</b><span>◆</span><b>Отчёт каждые 3 дня</b></div>

      <section className="section"><div className="container intro-grid">
        <div><div className="eyebrow">Больше ясности — меньше тревоги</div><h2 className="intro-title">Каждый этап понятен. Каждая сумма согласована.</h2></div>
        <div className="intro-copy"><p>Ремонт не должен превращаться в бесконечные звонки и внезапные расходы. Начинаем с замера и подробного плана, показываем прогресс и сдаём работу поэтапно.</p><p><strong>Вы знаете, что происходит в квартире и за что платите.</strong> Договорённости и последовательность работ заранее видны в смете.</p><div className="stats"><div className="stat"><strong>4 этапа</strong><span>приёмки и оплаты</span></div><div className="stat"><strong>3 дня</strong><span>между фотоотчётами</span></div><div className="stat"><strong>0 ₽</strong><span>замер по Омску</span></div></div></div>
      </div></section>

      <section className="section before-after-section" id="before-after"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Один адрес · две точки</div><h2>От чернового корпуса до тёплого дома</h2></div><p>Интерактивный пример для ЖК «Кузьминки»: перетяните линию, чтобы сравнить состояния.</p></div>
        <div className="before-after" style={{ '--ba-position': `${beforeAfter}%` } as CSSProperties}>
          <img className="ba-after" src={assetUrl('images/hero-remont.webp')} alt="Демонстрационный пример готового интерьера в тёплых оттенках" />
          <div className="ba-before-clip"><img className="ba-before" src={assetUrl('images/before-kuzminki.webp')} alt="Демонстрационный пример квартиры в ЖК Кузьминки до отделки, черновой корпус" /></div>
          <span className="ba-label ba-label-before">ДО · ЧЕРНОВАЯ</span><span className="ba-label ba-label-after">ПОСЛЕ · ОТДЕЛКА</span>
          <div className="ba-divider" aria-hidden="true"><span>↔</span></div>
          <label className="sr-only" htmlFor="before-after-range">Сравнить квартиру до и после ремонта</label><input id="before-after-range" className="ba-range" type="range" min="5" max="95" value={beforeAfter} onChange={(event) => setBeforeAfter(Number(event.target.value))} aria-valuetext={`${beforeAfter}% показано состояния до ремонта`} data-testid="input-before-after" />
        </div><p className="before-after-caption">Демонстрационный визуальный пример · ЖК «Кузьминки» · материалы и интерьер условные</p>
      </div></section>

      <section className="section calculator" id="calculator"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Планируем бюджет</div><h2>Прикиньте масштаб работ</h2></div><p>Калькулятор показывает предварительный ориентир. Точную стоимость рассчитывают после знакомства с объектом и составом работ.</p></div>
        <div className="calc-layout">
          <div className="calc-form"><div className="field-label">Тип жилья</div><div className="type-grid" role="group" aria-label="Выберите тип жилья">{(['Новостройка (черновая / white box)', 'Вторичное жильё (с демонтажем)'] as HomeType[]).map((type) => <button key={type} type="button" className={`choice ${homeType === type ? 'active' : ''}`} aria-pressed={homeType === type} onClick={() => setHomeType(type)}>{type}</button>)}</div>
            <div className="field-label">Уровень ремонта</div><div className="tariff-grid" role="group" aria-label="Выберите тариф">{(Object.keys(calculatorConfig.tariffs) as Tariff[]).map((item) => <button key={item} type="button" className={`tariff ${tariff === item ? 'active' : ''}`} aria-pressed={tariff === item} onClick={() => setTariff(item)}><strong>{item}</strong><small>{rub(calculatorConfig.tariffs[item].rate)} / м² · ориентир</small></button>)}</div>
            <label htmlFor="area-range" className="field-label">Площадь <span className="area-value">{area} м²</span></label><input id="area-range" data-testid="input-area-range" type="range" min={calculatorConfig.area.min} max={calculatorConfig.area.max} step={calculatorConfig.area.step} value={area} onChange={(event) => setArea(Number(event.target.value))} aria-valuetext={`${area} квадратных метров`} /><div className="range-ends"><span>{calculatorConfig.area.min} м²</span><span>{calculatorConfig.area.max} м²</span></div>
            <div className="addons">{calculatorConfig.addOns.map((item) => <label key={item.id} className="check-row"><input type="checkbox" checked={selectedAddons.includes(item.id)} onChange={() => toggleAddon(item.id)} aria-label={`Добавить: ${item.label}`} /><span>{item.label}<small>{item.detail}</small></span></label>)}</div>
          </div>
          <aside className="calc-result" aria-live="polite" data-testid="status-estimate">
            <div><div className="result-tag">Ориентир для планирования</div><div className="result-price">{formatK(estimate)}</div><p className="result-sub">Диапазон: {formatK(estimate - estimate * range)} — {formatK(estimate + estimate * range)}</p>{materialsSavings > 0 && <p className="result-sub savings-note">Возможная экономия на материалах: {rub(materialsSavings)}*</p>}
            <div className="result-meta"><div><small>Срок ориентировочно</small><strong>{duration}–{duration + Math.ceil(duration * .18)} дней</strong></div><div><small>Площадь</small><strong>{area} м² · {homeType.toLowerCase()}</strong></div></div><div className="gift"><strong>В тариф включено:</strong> {calculatorConfig.tariffs[tariff].gift}</div>
            <div className="budget-distribution"><h3>Как распределяется бюджет</h3>{[['Черновые работы', 35], ['Электрика и сантехника', 25], ['Чистовая отделка', 40]].map(([label, share]) => <div className="budget-line" key={label}><div><span>{label}</span><strong>{share}%</strong></div><div className="budget-track"><i style={{ width: `${share}%` }} /></div></div>)}</div>
            <div className="payment-plan"><h3>Четыре равных платежа по актам</h3><div>{['Подготовка', 'Черновые работы', 'Чистовая отделка', 'Итоговая приёмка'].map((step, index) => <p key={step}><span>{String(index + 1).padStart(2, '0')} · {step}</span><strong>{rub(estimate / 4)}</strong></p>)}</div></div>
            <button className="button button-outline print-button" type="button" onClick={() => window.print()}><Printer size={15} /> Скачать расчёт в PDF</button>
            </div>
            <div><div className="share-actions"><button type="button" onClick={() => openPreview('WhatsApp', estimateMessage)} aria-label="Предпросмотр сообщения для WhatsApp"><MessageCircle size={15} /> WhatsApp</button><button type="button" onClick={() => openPreview('Telegram', estimateMessage)} aria-label="Предпросмотр сообщения для Telegram"><Send size={14} /> Telegram</button></div><p className="calc-disclaimer">Откроется текст сообщения — проверьте его и скопируйте, чтобы отправить самостоятельно.</p></div>
          </aside>
        </div>
      </div></section>

      <section className="section" id="projects"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Омск · примеры формата работ</div><h2>От первого слоя до готового дома</h2></div><p>Подборка демонстрационных примеров с этапами и ориентиром по стоимости.</p></div>
        <div className="filters" role="group" aria-label="Фильтр примеров работ">{filters.map((item) => <button key={item} className={`filter ${filter === item ? 'active' : ''}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <div className="work-grid">{shownProjects.map((project) => <article className="project" key={project.id} data-testid={`card-project-${project.id}`}><button type="button" className="project-media" onClick={() => setActiveProject(project)} aria-label={`Подробности: ${project.title}`}><img src={assetUrl(project.image)} alt={project.alt} loading="lazy" /></button><div className="project-info"><div><div className="project-index">ПРИМЕР {String(project.id).padStart(2, '0')} · {project.category}</div><h3>{project.title}</h3><p>{project.layout} · {project.area} м² · {project.duration} дней</p><div className="project-details"><strong>Демо-смета работ: {rub(project.workEstimate)}</strong><span>Этапы: {project.stages.map(([name]) => name).join(' · ')}</span></div></div><button type="button" className="project-open" onClick={() => setActiveProject(project)} aria-label={`Открыть подробности: ${project.title}`}><ArrowDownRight size={22} /></button></div></article>)}</div>
      </div></section>

      <section className="section steps" id="process"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Контроль на каждом шаге</div><h2>Четыре этапа. Четыре точки контроля.</h2></div><p>Последовательно обсуждаем, выполняем, показываем результат и только потом переходим дальше.</p></div>
        <div className="trust-grid">{trustItems.map(([num, title, text]) => <article key={num} className="trust-item"><div className="trust-number">{num} / 04</div><h3>{title}</h3><p>{text}</p></article>)}</div>
        <div className="stage-list">{stages.map(([num, title, text]) => <article className="stage" key={num}><small>{num}</small><strong>{title}</strong><p>{text}</p></article>)}</div>
      </div></section>

      <section className="section geography-section" id="geography"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Работаем по городу</div><h2>Омск — район за районом</h2></div><p>Выберите часть города: примерный путь и адреса меняются вместе с ней.</p></div>
        <div className="district-layout"><div className="district-picker" role="group" aria-label="Выберите район Омска">{omksDistricts.map((district) => <button type="button" key={district.name} className={selectedDistrict === district.name ? 'active' : ''} aria-pressed={selectedDistrict === district.name} onClick={() => setSelectedDistrict(district.name)}>{district.name}<ArrowRight size={14} /></button>)}</div>
          <article className="district-card" aria-live="polite" data-testid="card-district-info"><div className="district-card-top"><MapPin size={18} /><span>ДЕМО-ЗОНА ВЫЕЗДА</span></div><h3>{currentDistrict.name}</h3><div className="district-metrics"><div><small>Ориентир до адреса</small><strong>{currentDistrict.arrival}</strong></div><div><small>Пример объектов</small><strong>{currentDistrict.count}</strong></div></div><p><strong>Жилые комплексы и микрорайоны</strong><br />{currentDistrict.complexes}</p><small className="demo-note">Маршруты и счётчики — демонстрационные данные интерфейса.</small></article>
        </div>
        <div className="booking-load"><div><div className="eyebrow">Ближайший замер</div><strong>{visitDate}</strong><span>Демо-окно · время согласуем отдельно</span></div><div className="crew-status"><i aria-hidden="true" /><strong>Свободно 2 бригады для старта работ</strong><span>Демо-доступность, не онлайн-расписание</span></div></div>
      </div></section>

      <section className="section supply-section"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Комплектация без суеты</div><h2>Материалы, доставка, порядок</h2></div><p>Три понятных блока, которые можно адаптировать под реальные условия бизнеса.</p></div>
        <div className="supply-grid">
          <article className="supply-card"><span className="supply-number">01</span><h3>Партнёрская скидка</h3><p>Демо-условие 10–15% на отдельные позиции в Бауцентре и Лемана ПРО. Конкретные товары и скидку подтверждаем до закупки.</p><strong>Сначала согласование · потом заказ</strong></article>
          <article className="supply-card"><span className="supply-number">02</span><h3>Фото чеков и закупки</h3><p>Собираем подтверждения покупок в одном отчёте: позиции, количество и дата. Можно сверить заказ с утверждённой ведомостью.</p><strong>Прозрачность каждой покупки</strong></article>
          <article className="supply-card"><span className="supply-number">03</span><h3>Доставка и вывоз</h3><p>Согласуем подъём материалов, этаж и доступность лифта. Строительный мусор вывозится отдельно по согласованному объёму.</p><strong>Логистика до начала этапа</strong></article>
        </div>
      </div></section>

      <section className="section price-section" id="prices"><div className="container">
        <div className="section-head"><div><div className="eyebrow">Прозрачность по работам</div><h2>Ориентиры по отдельным работам</h2></div><p>Выберите раздел или найдите нужную позицию. Добавьте строки в мини-смету.</p></div>
        <div className="price-tools"><div className="tabs" role="tablist" aria-label="Разделы прайса">{(Object.keys(priceList) as (keyof typeof priceList)[]).map((tab) => <button className={`tab ${priceTab === tab ? 'active' : ''}`} type="button" role="tab" aria-selected={priceTab === tab} key={tab} onClick={() => setPriceTab(tab)}>{tab}</button>)}</div><label className="search-wrap"><Search size={16} aria-hidden="true" /><input type="search" data-testid="input-price-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти работу" aria-label="Поиск по прайсу" /></label></div>
        <div role="tabpanel"><table className="price-table"><thead><tr><th aria-label="Добавить в смету"></th><th>Наименование работы</th><th>Единица</th><th>Ориентир</th></tr></thead><tbody>{shownPrices.length ? shownPrices.map((item) => <tr key={item.key}><td className="price-select"><button type="button" aria-label={`${pickedPrices[item.key] ? 'Убрать из' : 'Добавить в'} мини-смету: ${item.name}`} aria-pressed={Boolean(pickedPrices[item.key])} onClick={() => togglePrice(item)} data-testid={`button-price-${item.name.replace(/\W/g, '-').toLowerCase()}`}>{pickedPrices[item.key] ? <Check size={15} /> : <Plus size={15} />}</button></td><td>{item.name}{pickedPrices[item.key] ? <span className="quantity-controls"><button type="button" aria-label={`Уменьшить количество: ${item.name}`} onClick={() => changePriceQuantity(item.key, -1)}>−</button><span>{pickedPrices[item.key]}</span><button type="button" aria-label={`Увеличить количество: ${item.name}`} onClick={() => changePriceQuantity(item.key, 1)}>+</button></span> : null}</td><td>{item.unit}</td><td>{rub(item.cost)} / {item.unit}</td></tr>) : <tr><td colSpan={4}>По вашему запросу ничего не найдено. Измените поисковую фразу.</td></tr>}</tbody></table></div>
        <p className="price-foot">Мини-смета — удобный расчётный пример. Количество и состав работ уточняются по объекту.</p>
      </div></section>

      <section className="section" id="faq"><div className="container faq-layout">
        <div className="faq-side"><div className="eyebrow">Вопросы до старта</div><h2>Всё, что важно узнать заранее</h2><p>Разобрали бытовые детали: часы тишины, поставки материалов и вывоз мусора.</p><a className="button button-outline" href="#calculator">Сначала рассчитать <ArrowRight size={15} /></a></div>
        <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div></section>

      <section className="container" id="contact"><div className="cta-band"><div><h2>Начните с замера и честного разговора о бюджете.</h2><p>Бесплатный выезд по Омску. Без обязательств и обещаний «за копейки».</p></div><button className="button button-light" type="button" onClick={() => setBookingOpen(true)}>Записаться на замер <ArrowRight size={16} /></button></div></section>

      <footer className="footer"><div className="container"><div className="footer-top"><div><a href="#top" className="brand"><span className="brand-mark">СМ<br />55</span><span className="brand-name">Сибирский Мастер 55<span className="brand-note">Ремонт квартир · Омск</span></span></a></div><nav className="footer-nav" aria-label="Навигация в подвале"><a href="#calculator">Калькулятор</a><a href="#projects">Примеры</a><a href="#process">Этапы</a><a href="#prices">Цены</a><a href="#faq">Вопросы</a></nav></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Сибирский Мастер 55 · Омск</span><span>Демонстрационный концепт для портфолио разработчика · Все цены, сроки и объекты приведены для примера</span></div></div></footer>

      {pickedCount > 0 && <aside className="estimate-badge" aria-live="polite" data-testid="status-mini-estimate"><div><span>Выбрано работ: {pickedCount} · Ориентир: {rub(pickedTotal)}</span></div><button type="button" onClick={() => openPreview('мини-сметы', `Мини-смета работ\n${miniEstimateMessage}\n\nОриентир за выбранные позиции: ${rub(pickedTotal)}\nКоличество позиций: ${pickedCount}\n\nЭто предварительный демонстрационный расчёт.`)} aria-label="Оформить расчёт выбранных работ">Оформить расчёт</button></aside>}
      <div className="mobile-cta"><a className="button button-primary" href="#calculator">Калькулятор <ArrowRight size={15} /></a><button className="button button-outline" type="button" onClick={() => setBookingOpen(true)}>Замер <Ruler size={15} /></button></div>

      <DialogBox open={bookingOpen} onClose={closeBooking} label="Запись на бесплатный замер">
        <div className="modal-head"><div><div className="eyebrow">{bookingComplete ? 'Готово' : 'Замер по Омску · 0 ₽'}</div><h2>{bookingComplete ? 'Контакт сохранён в демо' : 'Записаться на замер'}</h2></div><button className="modal-close" type="button" onClick={closeBooking} aria-label="Закрыть окно"><X size={18} /></button></div>
        {bookingComplete ? <div role="status" data-testid="status-booking-success"><div className="success-mark"><Check size={24} /></div><p className="success-copy">Заявка сформирована — так ваш клиент оставит контакт за 15 секунд</p><p className="modal-lead">Это демонстрационное состояние интерфейса: данные никуда не отправлялись.</p><button className="button button-primary" type="button" onClick={closeBooking}>Понятно</button></div> : <form className="booking-form" onSubmit={submitBooking}>
          <label htmlFor="booking-name">Ваше имя<input id="booking-name" autoComplete="name" value={bookingName} onChange={(event) => setBookingName(event.target.value)} placeholder="Например, Анна" required /></label>
          <label htmlFor="booking-phone">Телефон<input id="booking-phone" type="tel" autoComplete="tel" inputMode="tel" value={bookingPhone} onChange={(event) => setBookingPhone(formatPhone(event.target.value))} placeholder="+7 (___) ___-__-__" pattern="\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}" required aria-describedby="phone-hint" /></label>
          <label htmlFor="booking-district">Район или жилой комплекс<select id="booking-district" value={bookingDistrict} onChange={(event) => setBookingDistrict(event.target.value)} required><option value="" disabled>Выберите район</option>{bookingDistricts.map((district) => <option value={district} key={district}>{district}</option>)}</select></label>
          <fieldset className="contact-options"><legend>Предпочтительный способ связи</legend>{['Звонок', 'WhatsApp', 'Telegram'].map((method) => <label key={method}><input type="radio" name="contact-method" value={method} checked={bookingContact === method} onChange={() => setBookingContact(method)} /><span>{method}</span></label>)}</fieldset>
          <p className="form-hint" id="phone-hint">После отправки появится только демо-подтверждение. Форма не подключена к серверу.</p><button className="button button-primary" type="submit">Показать демо-подтверждение <ArrowRight size={15} /></button>
        </form>}
      </DialogBox>

      <DialogBox open={Boolean(activeProject)} onClose={closeProject} wide label={activeProject ? `Подробности проекта ${activeProject.title}` : 'Подробности примера'}>
        {activeProject && <><div className="modal-head"><div><div className="eyebrow">Пример {String(activeProject.id).padStart(2, '0')} · {activeProject.category}</div><h2>{activeProject.title}</h2></div><button className="modal-close" type="button" onClick={closeProject} aria-label="Закрыть окно"><X size={18} /></button></div>
          <img className="project-modal-image" src={assetUrl(activeProject.image)} alt={activeProject.alt} /><p className="modal-lead">{activeProject.layout} · {activeProject.area} м² · ориентир по сроку {activeProject.duration} дней</p>
          <div className="detail-columns"><div><h3>Этапы работ</h3><ul className="detail-list">{activeProject.stages.map(([stage, time]) => <li key={stage}><span>{stage}</span><strong>{time}</strong></li>)}</ul></div><div><h3>Примерная смета работ</h3><ul className="detail-list">{activeProject.breakdown.map(([name, cost]) => <li key={name}><span>{name}</span><strong>{rub(cost)}</strong></li>)}</ul><div className="cost-total"><span>Итого за работы</span><strong>{rub(activeProject.workEstimate)}</strong></div></div></div></>}
      </DialogBox>

      <DialogBox open={Boolean(previewText)} onClose={closePreview} label={`Предпросмотр сообщения для ${previewKind}`}>
        <div className="modal-head"><div><div className="eyebrow">Сообщение для {previewKind}</div><h2>Расчёт перед отправкой</h2></div><button className="modal-close" type="button" onClick={closePreview} aria-label="Закрыть окно"><X size={18} /></button></div><p className="modal-lead">Проверьте текст. Он не отправляется автоматически.</p><pre className="preview-message" data-testid="text-message-preview">{previewText}</pre><div className="preview-actions"><button className="button button-primary" type="button" onClick={copyPreview}><Copy size={15} />{copied ? 'Скопировано' : 'Скопировать текст'}</button><button className="button button-outline" type="button" onClick={closePreview}>Закрыть</button></div>
      </DialogBox>

      <DialogBox open={featuresOpen} onClose={() => setFeaturesOpen(false)} label="Фишки демо-концепта" wide>
        <div className="modal-head"><div><div className="eyebrow">Что внутри концепта</div><h2>Механики, которые ведут к заявке</h2></div><button className="modal-close" type="button" onClick={() => setFeaturesOpen(false)} aria-label="Закрыть окно"><X size={18} /></button></div>
        <p className="modal-lead">Каждый сценарий показывает, как сайт помогает посетителю сделать следующий понятный шаг.</p>
        <div className="feature-list"><article><strong>01 · Калькулятор</strong><span>Ориентир, структура бюджета, этапная оплата и печатная версия для сохранения в PDF.</span></article><article><strong>02 · Запись на замер</strong><span>Короткая форма с районом, телефоном и удобным способом связи.</span></article><article><strong>03 · Примеры объектов</strong><span>Подробности кейсов открываются в диалоге: сроки этапов и разбивка работ.</span></article><article><strong>04 · Мини-смета</strong><span>Можно выбрать работы и количество, увидеть ориентир и собрать текст расчёта.</span></article><article><strong>05 · Предпросмотр сообщения</strong><span>Посетитель проверяет и копирует текст сам — ничего не отправляется автоматически.</span></article></div>
        <p className="demo-note">Формы, доступность бригад, суммы и объекты здесь — демонстрация интерфейса.</p><a className="button button-primary" href="https://developer-omsk.ru/#contacts" target="_blank" rel="noreferrer">Заказать адаптацию <ArrowRight size={15} /></a>
      </DialogBox>

      <section className="print-estimate" aria-hidden="true">
        <div className="print-brand"><span>СМ / 55</span><div><strong>Сибирский Мастер 55</strong><small>Предварительный расчёт · Омск</small></div></div>
        <p className="print-date">Сформировано: {printedDate}</p>
        <h1>Расчёт ремонта квартиры</h1>
        <p>{area} м² · {homeType} · тариф «{tariff}»</p>
        <p>Дополнительные опции: {addOnMessage}</p>
        <table><thead><tr><th>Этап</th><th>Доля бюджета</th><th>Платёж по акту</th></tr></thead><tbody>{[['Черновые работы', '35%'], ['Электрика и сантехника', '25%'], ['Чистовая отделка', '40%'], ['Итоговая приёмка', '—']].map(([stage, share], index) => <tr key={stage}><td>{stage}</td><td>{share}</td><td>{rub(estimate / 4)}</td></tr>)}</tbody></table>
        <div className="print-total"><span>Ориентир по работам</span><strong>{rub(estimate)}</strong></div><p className="print-legal">Демонстрационный расчёт для портфолио. Итоговые объём и стоимость определяются после замера и согласования работ.</p>
      </section>
    </main>
  );
}

export default App;
