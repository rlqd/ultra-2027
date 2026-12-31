export type Run = { found: boolean[]; faults: number[][] }
export function newRun(): Run {
  const faults: number[][] = Array.from({ length: 5 }, () => [])
  const tools = [0, 1, 2, 3, 4, 5]
  const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]!
  // Randomize the guaranteed repairs so any tool can be the extra fault.
  const remaining = [...tools]
  while (remaining.length) {
    const tool = remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0]!
    const choices = faults.filter((a) => a.length < 3)
    const empty = choices.filter((a) => !a.length)
    pick(empty.length ? empty : choices).push(tool)
  }
  for (const group of faults) {
    const size = 1 + Math.floor(Math.random() * 3)
    while (group.length < size) group.push(pick(tools.filter((t) => !group.includes(t))))
  }
  return { found: tools.map(() => false), faults }
}
export function read(key: string) {
  try {
    return localStorage.getItem('ultra.' + key)
  } catch {
    return null
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem('ultra.' + key, value)
  } catch {
    /* Private browsing may disable storage. */
  }
}
export function resume(): Run {
  try {
    const data = JSON.parse(read('run') || 'null') as Run
    if (
      Array.isArray(data.found) &&
      data.found.length === 6 &&
      data.found.every((b) => typeof b === 'boolean') &&
      Array.isArray(data.faults) &&
      data.faults.length === 5 &&
      data.faults.every(
        (a) =>
          Array.isArray(a) &&
          a.length <= 3 &&
          new Set(a).size === a.length &&
          a.every((n) => Number.isInteger(n) && n >= 0 && n < 6),
      ) &&
      data.found.every((b, i) => b || data.faults.some((a) => a.includes(i)))
    )
      return data
  } catch {
    /* Start fresh if an old save can't be read. */
  }
  return newRun()
}
export const en = {
  machines: [
    'Electric Blast Furnace',
    'Large Steam Turbine',
    'Large Chemical Reactor',
    'Industrial Maceration Stack',
    'Vacuum Freezer',
  ],
  tools: ['Wrench', 'Hammer', 'Screwdriver', 'Soft Mallet', 'Soldering Iron', 'Crowbar'],
  faults: [
    'Loose pipe',
    'Dented plating',
    'Loose screws',
    'Stuck mechanism',
    'Burnt circuit',
    'Foreign object',
  ],
  hints: [
    'Check the furnace chest',
    'Look beside the maceration stack',
    'Check the turbine chest',
    'Look beside the reactor',
    'Check the freezer chest',
    'Check the left turbine shelf',
  ],
  title: 'Machines',
  help: 'How to play',
  sound: 'Sound',
  close: 'Close',
  toolsLabel: 'Tools',
  online: 'Machine online',
  found: 'Found',
  fixed: 'Repaired',
  pan: 'Drag to explore',
  apply: 'Use',
  select: 'Choose a matching tool below',
  wrong: 'Try a different tool',
  again: 'Play again',
  lang: 'Русский',
  zoom: 'Zoom in',
  out: 'Zoom out',
  chest: 'Chest',
  guide: [
    'Find six tools in chests and on factory shelves. Select an empty slot for a hint.',
    'Open a machine marked with ! and use the matching tools to fix its faults.',
    'Drag to explore. Zoom with + and −, the mouse wheel or a pinch.',
  ],
  win: 'Happy new year 2027!',
  restart: 'Restart',
  confirm: 'Start a new game? Your repairs will be lost.',
  cancel: 'Cancel',
  back: 'Back to map',
}
export const ru: typeof en = {
  machines: [
    'Электрическая доменная печь',
    'Большая паровая турбина',
    'Большой химический реактор',
    'Промышленный дробитель',
    'Вакуумный морозильник',
  ],
  tools: ['Гаечный ключ', 'Молоток', 'Отвёртка', 'Киянка', 'Паяльник', 'Монтировка'],
  faults: [
    'Труба расшаталась',
    'Обшивка помята',
    'Винты ослабли',
    'Что-то застряло',
    'Схема перегорела',
    'Посторонний предмет',
  ],
  hints: [
    'Проверьте сундук у печи',
    'Посмотрите у дробителя',
    'Проверьте сундук у турбины',
    'Посмотрите у реактора',
    'Проверьте сундук у морозильника',
    'Осмотрите левую полку у турбины',
  ],
  title: 'Машины',
  help: 'Как играть',
  sound: 'Звук',
  close: 'Закрыть',
  toolsLabel: 'Инструменты',
  online: 'Машина работает',
  found: 'Найдено',
  fixed: 'Исправлено',
  pan: 'Двигайте карту',
  apply: 'Чинить',
  select: 'Выберите подходящий инструмент внизу',
  wrong: 'Попробуйте другой инструмент',
  again: 'Играть снова',
  lang: 'English',
  zoom: 'Приблизить',
  out: 'Отдалить',
  chest: 'Сундук',
  guide: [
    'Найдите шесть инструментов в сундуках и на полках. Нажмите на пустую ячейку для подсказки.',
    'Откройте машину со знаком ! и устраните поломки подходящими инструментами.',
    'Перетаскивайте карту. Меняйте масштаб кнопками + и −, колёсиком мыши или двумя пальцами.',
  ],
  win: 'С Новым годом 2027!',
  restart: 'Начать заново',
  confirm: 'Начать новую игру? Весь прогресс будет потерян.',
  cancel: 'Отмена',
  back: 'На карту',
}
