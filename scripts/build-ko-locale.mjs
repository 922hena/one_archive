import fs from "fs";
import en from "../js/locales/en.js";

const ko = structuredClone(en);

Object.assign(ko.app, {
  skip: "본문으로 바로가기",
  home: "YEAR SCORE 홈",
  nav: "주 메뉴"
});

Object.assign(ko.home, {
  title: "환영합니다",
  lead: "전례력, 악보, 검색을 한곳에서 관리합니다.",
  calendarTitle: "전례력",
  calendarTitleWithCycle: "전례력({cycle})",
  today: "오늘",
  selected: "선택한 날짜",
  addMass: "+ 오늘 미사음악 저장",
  addMassLabel: "미사음악 추가",
  noMass: "이 날짜에 예정된 미사가 없습니다.",
  quickActions: "바로가기",
  addScore: "악보 추가",
  addScoreHint: "사진 또는 파일",
  search: "검색",
  searchHint: "악보",
  musicParts: "미사 음악 목록",
  musicPartsHint: "이 미사에서 음악으로 진행되는 부분을 저장합니다.",
  history: "기록",
  historyHint: "날짜별 기록"
});

Object.assign(ko.nav, {
  home: "홈",
  repertoire: "악보 보관함",
  search: "검색",
  mass: "Missa",
  library: "악보 보관함",
  layouts: "미사 음악 목록",
  account: "계정",
  logout: "로그아웃",
  logoutConfirm:
    "로그아웃할까요? 이 계정으로 로그인한 다른 기기(태블릿 등)도 곧 함께 로그아웃됩니다."
});

Object.assign(ko.common, {
  loading: "불러오는 중…",
  save: "저장",
  cancel: "취소",
  close: "닫기",
  confirm: "확인",
  confirmTitle: "확인",
  delete: "삭제",
  edit: "편집",
  open: "열기",
  remove: "제거",
  retry: "다시 시도",
  moveUp: "위로",
  moveDown: "아래로"
});

Object.assign(ko.liturgy, {
  unknown: "전례일 미확인",
  unknownHint:
    "이 날짜는 아직 공식 전례력과 대조되지 않았습니다. 직접 입력하거나 비워 둘 수 있습니다.",
  sourcePrefix: "출처:",
  sourceName: "한국천주교주교회의"
});
ko.liturgy.season.unknown = "미확인";
Object.assign(ko.liturgy.sundayCycle, {
  a: "가해",
  b: "나해",
  c: "다해"
});

Object.assign(ko.calendar, {
  title: "전례력",
  previousMonth: "이전 달",
  nextMonth: "다음 달",
  today: "오늘",
  legend: "점은 전례색입니다. 날짜를 두 번 누르면 예정된 미사를 엽니다.",
  chooseMass: "열 미사를 선택하세요",
  openFailed: "이 날짜를 열 수 없습니다. 다시 시도해 주세요.",
  massCountOne: "미사 1개",
  massCount: "미사 {count}개",
  massesHead: "Missa",
  pageTitle: "Missa",
  layoutLink: "미사 음악 목록",
  newMass: "+미사저장",
  noTime: "시간 없음",
  itemSummary: "{items}개 항목 · {linked}개 연결"
});

Object.assign(ko.mass, {
  untitled: "Missa",
  newTitle: "+ 추가",
  editTitle: "Missa 편집",
  titleLabel: "Missa",
  titlePlaceholder: "Missa pro populo",
  timeLabel: "시간",
  timeUnset: "—",
  timeCustom: "다른 시간",
  venueLabel: "장소",
  venuePlaceholder: "성당 이름",
  placeLayoutApplied:
    "이 장소의 미사 음악 목록을 ‘{name}’(으)로 맞춰 두었습니다. 이번 Missa에서만 바꿀 수 있습니다.",
  notesLabel: "메모",
  liturgyLabel: "전례",
  specialMass: "특별 Missa",
  specialButton: "+ 추가",
  specialAdd: "특별 Missa 추가",
  specialRemove: "제거",
  specialNamePlaceholder: "전례일 이름",
  manualName: "이름",
  color: "전례색",
  colorOption: {
    unknown: "미확인",
    green: "녹색",
    white: "백색",
    violet: "자색",
    red: "홍색",
    rose: "장미색"
  },
  statusField: "상태",
  statusOption: { planned: "예정", completed: "완료", cancelled: "취소" },
  status: { planned: "예정", completed: "완료", cancelled: "취소" },
  source: { official: "공식 전례력", user: "직접 입력", unknown: "전례일 미확인" },
  layoutLabel: "미사 음악 목록",
  layoutNone: "저장된 목록 사용",
  layoutNew: "+ 새 목록",
  layoutName: "목록 이름",
  layoutNamePlaceholder: "주일 오후 6시 미사 음악",
  layoutNameRequired: "목록 이름을 입력해 주세요.",
  layoutForRecurrence: "정기 Missa를 만들려면 저장된 목록을 고르거나 + 새 목록을 선택하세요.",
  selectAll: "모두 선택",
  clearAll: "모두 해제",
  recurrenceLabel: "반복",
  recurrenceHint: "Missa + 시간 + 장소 + 미사 음악 목록을 저장합니다. 전례는 날짜마다 적용됩니다.",
  recurrenceOnce: "한 번만",
  recurrenceWeekly: "매주",
  recurrenceBiweekly: "격주",
  recurrenceWeekday: "요일",
  recurrenceScope: "변경 적용",
  recurrenceThisOnly: "이번 Missa만",
  recurrenceFuture: "이번과 이후 Missa",
  recurrenceAll: "지난 Missa 포함 전체",
  recurrenceWeekdayHint: "요일을 바꾸려면 “이번과 이후 Missa”를 선택하세요.",
  recurrenceAllConfirm:
    "이름·시간·장소·미사 음악 목록이 지난 Missa에도 바뀝니다. ‘이번 Missa만’으로 바꾼 날짜와, 악보가 연결된 Missa의 음악 목록은 그대로입니다. 계속할까요?",
  seriesNeeded:
    "반복 저장에는 데이터베이스 업데이트가 필요합니다. ‘한 번만’으로 저장하거나 mass_series 마이그레이션을 적용하세요.",
  weekday: {
    0: "일요일",
    1: "월요일",
    2: "화요일",
    3: "수요일",
    4: "목요일",
    5: "금요일",
    6: "토요일"
  },
  saveButton: "저장",
  cancelButton: "취소",
  created: "Missa를 추가했습니다.",
  saved: "Missa를 저장했습니다.",
  saveFailed: "Missa를 저장하지 못했습니다. 다시 시도해 주세요.",
  edit: "편집",
  editItems: "항목 선택",
  delete: "삭제",
  pageTitle: "Missa",
  performMode: "연습모드",
  performSoon: "연주 모드는 곧 제공됩니다.",
  addScore: "+ 악보 추가",
  musicaMissae: "음악",
  noScore: "악보 없음",
  noLayout: "저장된 목록 없음",
  moreActions: "더 보기",
  moreFor: "{item} 더 보기",
  openScore: "악보 열기",
  linkFromRepertoire: "악보 보관함에서 연결",
  deleteConfirm: "Missa ‘{title}’와(과) 연결을 삭제합니다. 원본 악보는 악보 보관함에 남습니다.",
  deletePlayedConfirm:
    "Missa ‘{title}’와(과) 연결을 삭제합니다. 연주 기록도 함께 삭제됩니다(연주한 악보: {count}). 원본 악보는 악보 보관함에 남습니다.",
  deleted: "Missa를 삭제했습니다.",
  deleteFailed: "Missa를 삭제하지 못했습니다.",
  deleteScopeTitle: "정기 Missa 삭제",
  deleteScopeLead:
    "‘{title}’은(는) 정기 Missa입니다. 어디까지 삭제할까요? 삭제된 Missa의 연결도 함께 제거됩니다. 원본 악보는 악보 보관함에 남습니다.",
  deleteScope: {
    this: "이번 Missa만",
    future: "이 날짜부터 이후(여기서 반복 종료)",
    all: "지난 Missa 포함 전체(정기 설정도 삭제)"
  },
  deleteNext: "다음",
  deleteAllConfirm:
    "지난 Missa를 포함해 정기 Missa 전체를 삭제합니다. 다음 화면에서 삭제할 Missa를 고를 수 있습니다. 연주 기록이 있는 지난 Missa는 직접 체크해야 삭제됩니다. 계속할까요?",
  pickDeleteTitle: "삭제할 Missa 선택",
  pickFutureLead:
    "{date}부터 정기 Missa가 종료됩니다. 체크한 Missa와 연결이 삭제됩니다. 원본 악보는 악보 보관함에 남습니다.",
  pickAllLead:
    "정기 설정을 삭제합니다. 체크한 Missa와 연결이 삭제됩니다. 체크하지 않은 Missa는 한 번짜리로 남습니다. 원본 악보는 악보 보관함에 남습니다.",
  pickPlainHead: "자동으로 만든 항목 ({count})",
  pickCarefulHead: "악보 연결 또는 직접 수정됨 ({count}) — 하나씩 선택",
  pickPlayedHead: "연주 기록 있음 ({count}) — 삭제하면 기록도 함께 삭제",
  pickPlayedTag: "연주: {count}",
  pickPlayedConfirm:
    "연주 기록이 있는 체크된 Missa: {count} (연주한 악보: {songs}). 삭제하면 이 기록도 함께 삭제됩니다. 계속할까요?",
  pickRecordedHead: "연주 기록이 있어 삭제할 수 없음 ({count})",
  pickLinkedTag: "악보 연결됨",
  pickEditedTag: "수정됨",
  pickDeleteButton: "선택 항목 삭제 ({count})",
  pickKeepAll: "모두 유지",
  pickEndOnly: "Missa는 두고 반복만 종료",
  pickRemoveOnly: "Missa는 두고 정기 설정만 삭제",
  seriesEnded: "반복을 종료했습니다. 삭제한 Missa: {count}.",
  seriesEndedOnly: "반복을 종료했습니다. Missa는 유지했습니다.",
  seriesRemoved: "정기 설정을 삭제했습니다. 삭제한 Missa: {count}.",
  seriesRemovedOnly: "정기 설정을 삭제했습니다. 남은 Missa는 한 번짜리가 됩니다.",
  keptNote: "유지: {kept}.",
  keptAsOnce: "한 번짜리로 유지: {kept}.",
  oldWeekdayTitle: "이전 요일의 Missa",
  oldWeekdayLead:
    "{weekday}에 새 Missa를 만들었습니다. 이전 요일에 남은 Missa: {count}. 삭제할 항목을 선택하세요. 삭제된 Missa의 연결도 제거됩니다. 원본 악보는 악보 보관함에 남습니다.",
  weekdayMoved: "요일을 바꿨습니다. 이전 요일에서 삭제한 Missa: {count}.",
  weekdayMovedKept: "요일을 바꿨습니다. 이전 요일의 Missa는 유지했습니다.",
  notFound: "Missa를 찾을 수 없습니다. 삭제되었거나 다른 계정의 것일 수 있습니다.",
  backToCalendar: "전례력으로",
  backToDate: "‹ Missa",
  itemsHead: "미사 음악 목록",
  noItems: "음악 항목이 없습니다. “항목 선택”에서 켜 주세요.",
  officialName: "공식 이름: {name}",
  itemsEditTitle: "항목 선택",
  itemsEditHint:
    "항목과 이름 변경은 이 Missa에만 적용됩니다. 저장된 목록과 공식 목록은 그대로입니다.",
  itemsSaved: "음악 항목을 저장했습니다.",
  itemsSaveFailed: "음악 항목을 저장하지 못했습니다.",
  newScore: "새 악보",
  newScoreFor: "새 악보 — {item}",
  unnamedItem: "음악 항목",
  saveAndLink: "저장하고 연결",
  fromLibrary: "악보 보관함에서 연결",
  pickTitle: "악보 보관함에서 연결 — {item}",
  pickEmpty: "악보 보관함에 악보가 없습니다. 먼저 ‘새 악보’로 올려 주세요.",
  pickAllLinked: "악보 보관함의 모든 악보가 이미 이 항목에 연결되어 있습니다.",
  usedCount: "연결: {count}",
  link: "연결",
  linked: "‘{title}’을(를) {item}에 연결했습니다.",
  linkFailed: "연결하지 못했습니다.",
  unlink: "연결 해제",
  unlinkConfirm: "‘{title}’을(를) {item}에서 연결 해제할까요? 악보는 악보 보관함에 남습니다.",
  unlinkPlayedConfirm:
    "‘{title}’은(는) 이 Missa에서 연주한 것으로 집계됩니다. {item}에서 연결을 해제하면 연주 기록에서도 빠집니다. 연주하지 않았다면 ‘연주하지 않음으로 표시’를 사용하세요. 악보는 악보 보관함에 남습니다.",
  unlinked: "연결을 해제했습니다. 악보는 악보 보관함에 남습니다.",
  unlinkFailed: "연결을 해제하지 못했습니다.",
  playedHint:
    "Missa 다음 날부터 연결된 악보가 연주한 것으로 집계됩니다. 연주하지 않은 악보는 ⋯ 메뉴에서 ‘연주하지 않음으로 표시’를 선택하세요.",
  markNotPlayed: "연주하지 않음으로 표시",
  markPlayed: "연주함으로 표시",
  markedNotPlayed: "‘{title}’을(를) 연주하지 않음으로 표시했습니다. 연주 기록에서 빠집니다.",
  markedPlayed: "‘{title}’을(를) 다시 연주한 것으로 집계합니다.",
  playedFailed: "연주 여부를 바꾸지 못했습니다.",
  notPlayedTag: "연주하지 않음",
  addEntryNote: "메모 추가",
  editEntryNote: "메모 편집",
  entryNoteTitle: "연주 메모",
  entryNoteLabel: "메모",
  entryNoteHint: "이 Missa의 이 악보에만 저장됩니다. 검색의 메모·기록에 표시됩니다.",
  entryNoteSaved: "메모를 저장했습니다.",
  entryNoteFailed: "메모를 저장하지 못했습니다."
});

Object.assign(ko.places, {
  heading: "장소",
  lead: "장소에 저장된 미사 음악 목록을 연결해 둘 수 있습니다. 각 Missa에서는 따로 바꿀 수 있습니다.",
  empty: "등록된 장소가 없습니다. 여기서 추가하거나, Missa를 만들 때 ‘장소’에 새 이름을 입력하세요.",
  name: "장소 이름",
  namePlaceholder: "성당 이름",
  layout: "미사 음악 목록",
  layoutFor: "{name}의 미사 음악 목록",
  noLayout: "없음",
  add: "장소 추가",
  added: "장소를 추가했습니다.",
  nameRequired: "장소 이름을 입력해 주세요.",
  duplicate: "같은 이름의 장소가 이미 있습니다.",
  saved: "장소를 저장했습니다.",
  saveFailed: "장소를 저장하지 못했습니다.",
  moreFor: "{name} 더 보기",
  rename: "이름 바꾸기",
  renameTitle: "장소 이름 바꾸기",
  renameHint: "이 장소에 연결된 Missa에도 새 이름이 표시됩니다.",
  delete: "삭제",
  deleteConfirm: "장소에서 ‘{name}’을(를) 삭제할까요? Missa에 적힌 장소 이름은 남습니다.",
  deleted: "장소를 삭제했습니다.",
  deleteFailed: "장소를 삭제하지 못했습니다."
});

Object.assign(ko.roles, {
  hint: "왼쪽은 한글 보기입니다. 네모 칸에 다른 이름을 적으면 그 이름만 저장됩니다. 비우거나 그대로 두면 한글 이름을 씁니다.",
  selectAll: "모두 선택",
  clearAll: "모두 해제",
  renameLabel: "{name} 표시 이름",
  locked: "끌 수 없음: 악보가 연결되어 있습니다."
});

Object.assign(ko.parts, {
  candidatesHead: "항목 ({count})",
  selectedCount: "{count}개 선택",
  orderEmpty: "선택한 항목이 없습니다.",
  saveConfiguration: "목록 저장",
  confirmTitle: "목록 저장",
  confirmLead: "다음 항목이 저장됩니다.",
  backToEdit: "뒤로"
});

Object.assign(ko.connect, {
  button: "Missa에 연결",
  title: "‘{name}’ 연결",
  dateLabel: "날짜",
  chooseMass: "연결할 곳 선택",
  noMasses: "이 날짜에 예정된 항목이 없습니다. 먼저 전례력에서 추가하세요.",
  loadFailed: "이 날짜를 불러오지 못했습니다. 다시 시도해 주세요.",
  modeLegend: "여기에 이미 음악 항목이 있습니다",
  mode: { replace: "바꾸기", add: "추가" },
  modeHint: {
    replace: "이 목록을 사용합니다. 악보가 연결된 항목은 유지됩니다.",
    add: "현재 항목을 두고 없는 항목만 추가합니다."
  },
  previewHead: "결과",
  nothingToAdd: "모든 항목이 이미 있습니다. 변경되지 않습니다.",
  removedNote: "제거되는 항목: {count} (연결된 악보 없음).",
  keptNote: "악보 연결 때문에 유지: {count}.",
  connect: "연결",
  failed: "연결하지 못했습니다. 다시 시도해 주세요.",
  done: "{date}의 ‘{title}’에 연결했습니다.",
  doneButton: "완료",
  open: "열기",
  saveFirst: "먼저 목록을 저장한 뒤 연결하세요."
});

Object.assign(ko.layouts, {
  title: "미사 음악 목록",
  heading: "미사 음악 목록",
  partes: "미사 음악 목록",
  choose: "저장된 목록",
  newOption: "+ 새 목록",
  delete: "목록 삭제",
  lead: "이 미사에서 음악으로 진행되는 부분을 저장합니다.",
  new: "새 목록",
  newTitle: "새 목록",
  editTitle: "목록 편집",
  name: "목록 이름",
  namePlaceholder: "예: 주일 오후 6시 미사 음악",
  nameRequired: "목록 이름을 입력해 주세요.",
  partsRequired: "항목을 하나 이상 선택하세요.",
  confirmLead: "‘{name}’이(가) 다음 항목으로 저장됩니다.",
  items: "음악 항목",
  itemCount: "항목: {count}",
  updatedAt: "최근 수정 {at}",
  empty: "저장된 목록이 아직 없습니다.",
  saved: "목록을 저장했습니다.",
  saveFailed: "목록을 저장하지 못했습니다.",
  deleteConfirm: "‘{name}’을(를) 삭제할까요? 이것으로 만든 Missa는 그대로입니다.",
  deleted: "목록을 삭제했습니다.",
  deleteFailed: "목록을 삭제하지 못했습니다."
});

Object.assign(ko.library, {
  title: "악보 보관함",
  lead: "저장된 악보: {count}. 한 악보를 여러 날짜·Missa에 연결할 수 있습니다.",
  upload: "악보 올리기",
  empty: "저장된 악보가 없습니다. ‘악보 올리기’로 시작하세요.",
  untitled: "제목 없음",
  noFiles: "파일 없음",
  pdfSummary: "PDF: {count}",
  imageSummary: "이미지: {count}",
  pageNo: "{page}쪽",
  openFailed: "파일을 열 수 없습니다.",
  colTitle: "제목",
  colComposer: "작곡가",
  colFiles: "파일",
  colLinks: "연결",
  details: "파일 상세",
  detailsTitle: "파일 상세",
  scoreTitle: "제목",
  provisionalLabel: "원본 파일 이름",
  createdAt: "처음 저장",
  lastEditedAt: "최근 수정",
  filesHead: "파일",
  colPage: "쪽",
  colOriginal: "원본 파일 이름",
  colType: "형식",
  colSize: "크기",
  usageHead: "연결된 Missa",
  notUsed: "아직 어떤 Missa에도 연결되지 않았습니다.",
  editTitle: "악보 정보 편집",
  provisional: "원본 파일 이름: {name}",
  saved: "악보 정보를 저장했습니다.",
  saveFailed: "악보 정보를 저장하지 못했습니다.",
  deleteConfirm: "‘{title}’과(와) 파일을 삭제합니다. 되돌릴 수 없습니다.",
  deleted: "악보를 삭제했습니다.",
  deleteFailed: "악보를 삭제하지 못했습니다.",
  deleteLinked: "Missa에 연결된 악보는 삭제할 수 없습니다. 먼저 연결을 해제하세요.",
  searchScores: "악보 검색",
  keyLabel: "조성",
  keyTonic: "으뜸음",
  keyMode: "선법",
  keyNone: "—",
  keyText: "악보에 적힌 조성",
  keyTextPlaceholder: "예: d-Moll, ré mineur, 라단조",
  keySuggest: "{key} 사용",
  yearLabel: "작곡 연도",
  yearPlaceholder: "예: 1890",
  yearApprox: "대략적인 연도",
  yearInvalid: "800에서 2100 사이의 연도를 입력하세요.",
  approxYear: "약 {year}",
  periodLabel: "시대",
  periodAuto: "자동",
  periodHint:
    "작곡 연도를 입력하면 시대가 선택됩니다. 다른 시대로 바꿀 수 있습니다. 연도가 없으면 검색은 작곡가 시대를 임시로 사용합니다.",
  noteLabel: "악보 메모",
  performancesHead: "연주 ({count})",
  performancesHint:
    "각 Missa 다음 날부터 집계됩니다. 취소된 Missa와 ‘연주하지 않음’으로 표시한 악보는 제외됩니다.",
  notPerformed: "아직 연주 기록이 없습니다.",
  historyTitle: "연주 기록",
  historyFailed: "연주 기록을 불러오지 못했습니다.",
  infoOnly: "정보만 · 악보 파일 없음",
  infoOnlyHint:
    "파일 없이 저장됩니다. 미리보기와 연주 모드에는 파일이 필요합니다. 파일을 나중에 붙여도 연결·메모·기록은 유지됩니다.",
  infoDetails: "상세",
  infoDetailsTitle: "악보 상세",
  attachFile: "악보 파일 첨부",
  noScoreFile: "아직 악보 파일이 없습니다.",
  notFound: "이 악보를 찾을 수 없습니다.",
  deleteInfoConfirm: "‘{title}’과(와) 정보를 삭제합니다. 되돌릴 수 없습니다.",
  publisherLabel: "출판사",
  editionLabel: "판 / 편집",
  editionPlaceholder: "예: Urtext, 2판",
  scorebookLabel: "악보집",
  scorebookPageLabel: "쪽 번호",
  scorebookPagePlaceholder: "예: 23 또는 23–25",
  locationLabel: "실물 위치",
  locationPlaceholder: "예: 성가대 캐비닛, 바인더 3",
  linkLabel: "외부 링크",
  linkInvalid: "http:// 또는 https://로 시작하는 링크를 입력하세요.",
  durationLabel: "길이",
  durationPlaceholder: "분:초, 예: 4:30",
  durationInvalid: "길이를 분:초(예: 4:30) 또는 분 단위로 입력하세요. 최대 600분입니다.",
  difficultyLabel: "난이도",
  difficulty: {
    1: "1 · 매우 쉬움",
    2: "2 · 쉬움",
    3: "3 · 보통",
    4: "4 · 어려움",
    5: "5 · 매우 어려움"
  }
});

Object.assign(ko.keys.mode, {
  major: "장조",
  minor: "단조",
  modal: "선법",
  ambiguous: "불명확",
  atonal: "무조"
});
Object.assign(ko.keys.modeOption, {
  major: "장조",
  minor: "단조",
  modal: "선법",
  ambiguous: "불명확",
  atonal: "무조"
});

ko.periods = {
  renaissance: "르네상스",
  baroque: "바로크",
  classical: "고전",
  romantic: "낭만",
  modern: "현대"
};

Object.assign(ko.search, {
  title: "검색",
  target: "검색 대상",
  targetScores: "악보",
  targetHistory: "모든 기록",
  query: "검색",
  queryPlaceholder: "제목, 작곡가 또는 파일 이름",
  filters: "필터",
  clearAll: "모두 지우기",
  removeFilter: "{name} 필터 제거",
  customize: "필터 사용자 지정",
  customizeHint: "표시할 필터와 순서를 고릅니다. 계정에 저장됩니다.",
  customizeSaved: "필터를 저장했습니다.",
  customizeFailed: "필터를 저장하지 못했습니다.",
  filter: {
    liturgy: "전례시기",
    date: "날짜",
    composer: "작곡가",
    period: "음악사시대",
    count: "연주이력",
    key: "조성",
    venue: "장소",
    part: "미사 음악 목록",
    files: "악보 파일"
  },
  filesLegend: "악보 파일",
  files: { all: "전체", with: "악보 파일 있음", without: "정보만" },
  done: "완료",
  clear: "지우기",
  seasons: "전례 시기",
  observances: "전례일",
  observanceFind: "전례일 찾기",
  noObservances: "전례일을 찾지 못했습니다.",
  years: "연도",
  yearFrom: "시작 연도",
  yearTo: "끝 연도",
  months: "월",
  dates: "날짜",
  dateFrom: "시작",
  dateTo: "끝",
  composers: "작곡가",
  noComposers: "악보에 저장된 작곡가가 아직 없습니다. 악보 보관함의 ‘편집’에서 추가하세요.",
  periods: "시대",
  includeProvisional: "임시 시대 포함(작곡가 연대 기준)",
  provisional: "임시",
  keys: "조성",
  keyAnyMode: "모든 선법",
  keyAdd: "조성 추가",
  keyRemove: "{key} 제거",
  venues: "장소",
  noVenues: "장소가 아직 없습니다. 미사 음악 목록에서 추가하세요.",
  parts: "미사 음악 목록",
  moreParts: "+ 더보기",
  fewerParts: "줄여 보기",
  countLabel: "연주이력",
  countAny: "횟수 무관",
  countOp: { eq: "정확히", gte: "이상", lte: "이하", between: "사이" },
  countTimes: "회",
  countAnd: "그리고",
  countInvalid: "0 이상의 정수를 입력하세요.",
  countWithin:
    "다른 필터 안에서 집계합니다. 한 연주 기록이 시기·전례일·날짜·장소·미사 음악 목록을 함께 만족해야 합니다.",
  countAllTime: "전체 기간으로 집계합니다. 다른 필터를 넣으면 그 안에서 집계합니다.",
  extraLabel: "추가 조건",
  extraNone: "두 번째 조건 없음",
  extraAll: "전체 기간",
  extraVenue: "장소에서",
  basisWithin: "필터 안",
  basisAll: "전체 기간",
  results: "결과: {count}",
  historyResults: "연주: {count}",
  sort: "정렬",
  sortOption: {
    title: "제목",
    composer: "작곡가",
    period: "음악사시대",
    count: "연주",
    key: "조성",
    last_performed: "최근 연주",
    created: "추가일"
  },
  sortAscending: "오름차순",
  sortDescending: "내림차순",
  order: "순서",
  newest: "최신순",
  oldest: "오래된순",
  view: "보기",
  viewOption: { index: "목록", notes: "메모", preview: "미리보기" },
  colTitle: "제목",
  colKey: "조성",
  colPeriod: "음악사시대",
  colCount: "연주",
  colDate: "날짜",
  colPart: "미사 음악 목록",
  colPlace: "장소",
  colScore: "악보",
  timesPlayed: "{count}회 연주",
  scoreNote: "악보 메모",
  performanceNote: "연주 메모 · {date}",
  noNotes: "메모 없음.",
  noPreview: "볼 수 있는 악보 없음",
  loadMore: "더 보기",
  empty: "이 필터에 맞는 악보가 없습니다.",
  emptyLibrary: "악보 보관함에 악보가 아직 없습니다.",
  emptyHistory: "이 필터에 맞는 연주가 없습니다.",
  failed: "검색하지 못했습니다. 다시 시도해 주세요.",
  openScore: "악보 열기",
  addToMissa: "Missa에 추가",
  viewHistory: "기록 보기",
  moreFor: "{title} 더 보기",
  addTitle: "Missa에 추가",
  addDate: "날짜",
  addMissa: "Missa",
  addNoMass: "이 날짜에 Missa가 없습니다.",
  addOpenDate: "이 날짜 열기",
  addParts: "미사 음악 목록",
  addNoParts: "이 Missa에 음악 항목이 없습니다. ‘항목 선택’에서 켜 주세요.",
  addLinkedAlready: "연결됨"
});

Object.assign(ko.upload, {
  title: "악보 올리기",
  scoreTitle: "제목",
  composer: "작곡가",
  titlePlaceholder: "선택 사항",
  composerPlaceholder: "선택 사항",
  optionalHint: "제목과 작곡가는 나중에 넣을 수 있습니다. 비워 두면 파일 이름이 표시됩니다.",
  chooseFile: "파일 선택",
  takePhoto: "사진 촬영",
  cameraPhoto: "카메라 사진",
  rules:
    "PDF, JPG, PNG · 파일당 최대 {limit}. 사진은 이 기기에서 보정·압축되어 PDF 하나로 저장되며 원본 사진은 보관되지 않습니다. 저장 전에 쪽 순서를 확인하세요.",
  noneSelected: "선택한 파일이 없습니다.",
  pdfAlone: "PDF는 사진 없이 한 번에 하나만 올리세요.",
  badType: "‘{name}’은(는) 올릴 수 없습니다. PDF, JPG, PNG만 가능합니다.",
  tooLarge: "‘{name}’이(가) {limit}보다 큽니다.",
  emptyFile: "‘{name}’은(는) 빈 파일입니다.",
  progress: "파일 올리는 중 ({current}/{total})",
  failed: "악보를 올리지 못했습니다. 일부 올린 파일은 정리했습니다. 다시 시도해 주세요.",
  preparing: "악보 준비 중…",
  preparingPages: "쪽 준비 중 ({current}/{total})",
  uploading: "올리는 중…",
  retrying: "연결에 문제가 있습니다. 다시 시도 중 ({attempt}/{total})…",
  failedKept: "악보를 올리지 못했습니다. 이 기기에 보관되어 있습니다 — 다시 시도를 누르세요.",
  prepareFailed: "악보를 준비하지 못했습니다. 파일을 확인하고 다시 시도하세요.",
  pdfTooLarge: "압축 후에도 PDF가 {limit}보다 큽니다. 사진을 줄이거나 더 작은 PDF를 사용하세요.",
  preparedNote: "올릴 준비 완료: {name} ({size}). 제목과 작곡가는 아직 바꿀 수 있습니다.",
  retry: "다시 시도",
  discard: "버리기",
  discardConfirm: "끝나지 않은 업로드를 버릴까요? 이 기기에 보관한 악보도 삭제됩니다.",
  resumeTitle: "업로드 이어하기",
  resume: "이어하기",
  unfinished: "끝나지 않은 업로드: {name}.",
  saved: "악보를 저장했습니다.",
  savedButLinkFailed:
    "악보는 악보 보관함에 저장되었지만 연결하지 못했습니다. ‘악보 보관함에서 연결’로 다시 시도하세요.",
  infoOnlyButton: "악보 정보만 저장",
  infoOnlyLead: "파일이나 사진이 없나요? 악보 정보만 저장하세요.",
  infoOnlyTitle: "악보 정보만 저장",
  infoOnlyIntro:
    "종이 악보 등 다른 곳에 있는 악보용입니다. 파일·사진·첫 쪽이 필요 없고 업로드도 없습니다. 나중에 악보 파일을 붙일 수 있습니다.",
  infoOnlyMore: "자세히",
  infoOnlyLiturgyHint:
    "전례 시기·축일·미사 음악 목록·장소는 이 악보를 연결한 Missa에서 옵니다. 검색의 ‘Missa에 추가’ 또는 Missa의 ‘악보 보관함에서 연결’을 사용하세요.",
  infoOnlyDiscard: "선택한 파일은 저장되지 않습니다. 정보만으로 계속할까요?",
  infoOnlySaved: "악보 정보를 저장했습니다.",
  infoOnlyFailed: "악보 정보를 저장하지 못했습니다.",
  titleRequired: "제목 (필수)",
  titleMissing: "제목을 입력해 주세요.",
  attachTitle: "악보 파일 첨부",
  attachHint: "파일이 이 악보에 추가됩니다. 정보·Missa 연결·메모·연주 기록은 그대로입니다.",
  attachPreparedNote: "첨부 준비 완료: {name} ({size}).",
  attachHasFile: "이 악보에는 이미 악보 파일이 있습니다.",
  attachFailed: "파일을 첨부하지 못했습니다. 다시 시도를 누르세요.",
  attached: "악보 파일을 첨부했습니다."
});

Object.assign(ko.viewer, {
  count: "{page} / {total}",
  previous: "이전 쪽",
  next: "다음 쪽",
  pageAlt: "{page}쪽",
  original: "원본 파일",
  fullscreen: "전체 화면",
  exitFullscreen: "전체 화면 종료",
  fullscreenFailed: "이 기기에서는 전체 화면을 사용할 수 없습니다.",
  first: "첫 쪽입니다.",
  last: "마지막 쪽입니다.",
  touchHint: "왼쪽·오른쪽을 누르거나 밀어 넘기세요. ☰ 또는 가운데를 누르면 도구가 나타납니다.",
  keyHint: "← → 키 또는 페이지 넘김 페달로 넘기세요. ☰ 또는 가운데를 클릭하면 도구가 나타납니다.",
  loadFailed: "이 쪽을 불러오지 못했습니다.",
  pdfFailed: "PDF를 표시하지 못했습니다. ‘원본 파일’을 시도해 보세요."
});

Object.assign(ko.perform, {
  lineup: "연주 순서",
  prevSong: "이전 악보",
  nextSong: "다음 악보",
  firstSong: "첫 악보입니다.",
  lastSong: "마지막 악보입니다.",
  count: "악보 {song}/{songs} · {page}/{pages} · {current}/{total}",
  goToPage: "{page}쪽으로 이동",
  noWakeLock: "화면이 꺼질 수 있습니다. 시작 전에 자동 잠금 설정을 바꿔 주세요.",
  noScores: "연결된 악보가 아직 없습니다. 먼저 ‘악보 추가’ 또는 ‘악보 보관함에서 연결’을 사용하세요.",
  noFilesLinked:
    "연결된 악보에 파일이 아직 없습니다. 연주 모드를 쓰려면 ‘악보 파일 첨부’로 파일을 붙이세요.",
  noScoresOnDate: "이 날짜의 Missa에 연결된 악보가 아직 없습니다. 먼저 악보를 추가하세요.",
  viewTools: "화면 보기 도구",
  zoomIn: "확대",
  zoomOut: "축소",
  zoomFit: "쪽에 맞춤",
  zoomAdjust: "확대/축소를 1% 단위로 조절",
  zoomTitle: "확대/축소",
  zoomPercent: "확대 (%)",
  zoomMinusOne: "1% 축소",
  zoomPlusOne: "1% 확대",
  zoomReset: "쪽에 맞춤 (100%)",
  zoomHint:
    "{min}%에서 {max}%까지. 100%는 화면에 맞춤입니다. 이 기기에 세로·가로를 따로 저장합니다.",
  zoomInvalid: "{min}에서 {max} 사이의 숫자를 입력하세요.",
  pinch: "연주 모드에서 핀치 확대",
  pinchHint:
    "두 손가락으로 확대하고, 레이아웃이 잠긴 상태에서도 확대한 쪽을 옮길 수 있습니다. 이 기기에 저장됩니다.",
  autoFullscreen: "전체 화면으로 열기",
  autoFullscreenHint:
    "연주 모드를 열 때 브라우저·휴대폰 막대를 가립니다. 휴대폰·태블릿에서 다시 보이면(뒤로 가기 등) 악보를 한 번 눌러 다시 가리세요. 이 기기에 저장됩니다.",
  fitWidth: "너비에 맞춤",
  pagesOnScreen: "쪽",
  pagesOne: "화면에 1쪽 표시",
  pagesMany: "화면에 {count}쪽 표시",
  autoButton: "자동넘김설정",
  autoButtonOn: "넘김 켜짐",
  autoTitle: "자동 넘김",
  autoStart: "시작",
  autoStop: "중지",
  autoPause: "일시정지",
  autoResume: "다시 시작",
  autoButtonPaused: "넘김 일시정지",
  lockHint: "레이아웃이 잠겨 있습니다. 메뉴에서 ‘레이아웃 편집’을 선택해 바꾸세요.",
  showTools: "도구 표시",
  hideTools: "도구 숨기기",
  editTools: "레이아웃 도구",
  editLayout: "레이아웃 편집",
  editDone: "완료",
  editOn: "편집: 레이아웃과 버튼을 바꿀 수 있습니다.",
  editOff: "레이아웃 잠김.",
  quickGroup: "바로가기 버튼",
  quickTitle: "악보 위 바로가기 버튼",
  quick: { pages: "1 / 2쪽", brightness: "밝기", zoom: "확대 / 축소" },
  cornerLabel: "버튼 위치",
  corner: {
    "top-left": "왼쪽 위",
    "top-right": "오른쪽 위",
    "bottom-left": "왼쪽 아래",
    "bottom-right": "오른쪽 아래"
  },
  quickHint: "레이아웃이 잠겨 있어도 바로가기 버튼은 동작합니다. 이 기기에 저장됩니다.",
  quickOne: "1쪽",
  quickMany: "{count}쪽",
  quickPagesLabel: "화면 쪽 수: {count}. {next}(으)로 전환.",
  quickBrightnessLabel: "쪽 밝기 {value}%. 밝기 변경.",
  displayButton: "화면",
  displayTitle: "화면",
  showArrows: "페이지 화살표 표시",
  arrowSize: "화살표 크기",
  sizeSmall: "S",
  sizeMedium: "M",
  sizeLarge: "L",
  sizeSmallLabel: "작은 화살표",
  sizeMediumLabel: "보통 화살표",
  sizeLargeLabel: "큰 화살표",
  arrowOpacity: "화살표 투명도",
  brightness: "쪽 밝기",
  displayHint: "이 기기에 세로·가로를 따로 저장합니다.",
  displayReset: "초기화",
  notes: "필기도구",
  notesTitle: "필기 도구",
  notesHide: "필기 숨기기",
  notesShow: "필기 보이기",
  notesHidden: "필기가 숨겨져 있습니다. 필기 내용은 저장되어 있습니다.",
  notesHint: "악보 위에 그립니다. 필기는 이 기기에만 저장됩니다.",
  notesPen: "펜",
  notesHighlighter: "형광펜",
  notesEraser: "지우개",
  notesColorBlack: "검정",
  notesColorRed: "빨강",
  notesColorBlue: "파랑",
  notesColorGreen: "초록",
  notesColorYellow: "노랑",
  notesThin: "얇게",
  notesMedium: "보통",
  notesThick: "굵게",
  notesUndo: "실행 취소",
  notesRedo: "다시 실행",
  notesClear: "쪽 지우기",
  notesClearConfirm: "{page}쪽을 지울까요?",
  notesCleared: "{page}쪽을 지웠습니다. 실행 취소로 되돌릴 수 있습니다.",
  notesPenOnly: "펜만",
  notesPenOnlyHint: "손가락은 넘기기·확대, 스타일러스나 마우스만 그립니다.",
  notesPrivate: "비공개 보기",
  notesPrivateHint: "필기를 숨긴 채로 연주 모드 열기",
  notesMove: "이동",
  notesMoveHint: "끌어 위·아래·왼쪽·오른쪽에 놓기",
  notesMoveUp: "막대 위로",
  notesMoveDown: "막대 아래로",
  notesDone: "완료",
  notesSaveFailed: "이 기기에 필기를 저장하지 못했습니다. 여유 공간을 확인하세요.",
  autoDefault: "기본 초",
  autoPage: "{page}쪽",
  secondsUnit: "초",
  autoHint:
    "초는 0.1 단위(12.5) 또는 분:초(1:30). 비워 두면 기본값을 씁니다. 화면에 여러 쪽이 있으면 가장 긴 쪽만큼 유지됩니다.",
  autoInvalid: "{min}에서 {max} 사이의 초를 입력하세요.",
  autoEnded: "이 악보 끝에서 자동 넘김을 멈췄습니다.",
  offlineSave: "오프라인 저장",
  offlineSaving: "저장 중 {done}/{total}",
  offlineSaved: "오프라인 저장됨",
  offlineDone: "이 기기에 저장했습니다. 다시 받지 않고 열 수 있습니다.",
  offlineRemoved: "이 기기에서 제거했습니다.",
  offlineFailed: "이 기기에 저장하지 못했습니다. 여유 공간을 확인하고 다시 시도하세요.",
  dateButton: "연습모드",
  chooseMass: "Missa 선택",
  linkedScores: "연결 {count}개"
});

Object.assign(ko.camera, {
  title: "쪽 촬영",
  open: "쪽 촬영",
  shutter: "촬영",
  done: "완료 ({count})",
  stripLabel: "촬영한 사진",
  remove: "{page}쪽 사진 제거",
  starting: "카메라 시작 중…",
  ready: "악보를 프레임에 맞추고 촬영 버튼을 누르세요. 여러 장을 연속으로 찍을 수 있습니다.",
  unsupported:
    "이 주소에서는 앱 내 카메라를 쓸 수 없습니다. https 주소로 열거나 ‘사진 촬영’을 사용하세요.",
  denied: "카메라 사용이 허용되지 않았습니다. 브라우저 설정에서 카메라를 허용하세요.",
  notFound: "카메라를 찾지 못했습니다.",
  busy: "다른 앱이 카메라를 사용 중입니다. 종료한 뒤 다시 시도하세요.",
  failed: "카메라를 시작하지 못했습니다.",
  captureFailed: "사진을 저장하지 못했습니다. 다시 눌러 주세요.",
  discardConfirm: "촬영한 사진({count})을 버리고 닫을까요?",
  discard: "버리고 닫기",
  fileName: "촬영 {stamp} ({page}).jpg"
});

Object.assign(ko.editor, {
  title: "사진 편집",
  rotateLeft: "왼쪽으로 회전",
  rotateRight: "오른쪽으로 회전",
  resetCrop: "자르기 초기화",
  hint: "가장자리나 모서리를 끌어 남길 영역을 고르세요.",
  apply: "적용",
  applying: "적용 중…",
  failed: "사진을 편집하지 못했습니다. 다시 시도해 주세요.",
  loadFailed: "사진을 열지 못했습니다.",
  edited: "편집됨"
});

Object.assign(ko.pages, {
  edit: "쪽 편집",
  title: "쪽 편집 — {title}",
  hint: "쪽을 추가·삭제·재정렬합니다. 이 악보가 연결된 모든 Missa에 적용됩니다.",
  deleteHint:
    "제거한 쪽은 ‘저장’을 누르면 삭제되며 복구할 수 없습니다. 새 쪽은 저장 전에 회전·자를 수 있습니다.",
  newBadge: "새 쪽",
  keepOne: "최소 한 쪽은 남겨야 합니다. 악보 전체를 지우려면 악보 보관함에서 삭제하세요.",
  deleteConfirm: "삭제할 쪽: {count}. 삭제된 쪽은 복구할 수 없습니다.",
  saving: "쪽 순서 저장 중…",
  saved: "쪽을 저장했습니다.",
  saveFailed: "모든 쪽을 저장하지 못했습니다. ‘쪽 편집’을 다시 열어 확인하고 시도하세요.",
  unchanged: "변경 사항이 없습니다.",
  imagesOnly: "사진 악보에는 JPG·PNG만 추가할 수 있습니다.",
  pdfLater: "PDF 악보의 쪽 편집은 이후 단계에서 제공됩니다."
});

Object.assign(ko.errors, {
  generic: "요청을 처리하지 못했습니다. 다시 시도해 주세요.",
  network: "서버에 연결하지 못했습니다. 인터넷 연결을 확인하세요.",
  permission: "이 작업을 할 권한이 없습니다.",
  inUse: "연결된 기록이 있어 이 작업을 할 수 없습니다.",
  duplicate: "같은 항목이 이미 있습니다.",
  session: "세션이 만료되었습니다. 다시 로그인해 주세요.",
  loadFailed: "화면을 불러오지 못했습니다.",
  logoutFailed: "로그아웃하지 못했습니다. 다시 시도해 주세요.",
  config: "config.js의 Supabase 설정을 확인하세요."
});

Object.assign(ko.preview, {
  login: "로그인",
  locked: "미리보기입니다. 악보와 Missa를 추가하려면 로그인하세요."
});

function serialize(value, indent = 0) {
  const pad = "  ".repeat(indent);
  const pad2 = "  ".repeat(indent + 1);
  if (Array.isArray(value)) {
    return "[" + value.map((v) => serialize(v, indent + 1)).join(", ") + "]";
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    return (
      "{\n" +
      entries
        .map(([k, v]) => {
          const key = /^[A-Za-z_][\w$]*$/.test(k) ? k : JSON.stringify(k);
          return `${pad2}${key}: ${serialize(v, indent + 1)}`;
        })
        .join(",\n") +
      `\n${pad}}`
    );
  }
  return JSON.stringify(value);
}

const out = `// 화면 문구 사전(한국어). 날짜·전례색 약칭은 한국어, 전례 시기·전례일 명칭은 PRD에 따라 영어를 유지합니다.
// 음악 역할(라틴어), 작품·작곡가 원어, 사용자 메모는 번역하지 않습니다.
export default ${serialize(ko)};
`;

fs.writeFileSync(new URL("../js/locales/ko.js", import.meta.url), out);
console.log("wrote ko.js", Buffer.byteLength(out), "bytes");
