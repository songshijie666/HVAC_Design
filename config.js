/* ==========================================================================
   HVAC 暖通设计工具 — 配置数据
   站点地图、字段定义、文件路径映射 — 详见 URS.md 第 4、6 章

   item.type 取值：
     'menu'        子菜单页
     'txt'         设计说明模板（走 F2 字段检测/表单/替换流程）
     'spec'        专项说明 TXT（走 F3 仅展示+复制+下载）
     'pdf'         PDF 内嵌浏览
     'placeholder' 占位页面
   ========================================================================== */

// 资源文件根路径（相对 index.html）
const FILES_BASE = 'assets/files/设计说明/';

const PAGES = {
  // ===== 一级首页 =====
  root: {
    title: '首页',
    items: [
      { label: '设计说明模板', type: 'menu', target: 'template' },
      { label: '专项设计说明', type: 'menu', target: 'specialized' },
      { label: '暖通详图', type: 'menu', target: 'details' },
      { label: '产品样本', type: 'menu', target: 'products' },
    ],
  },

  // ===== 设计说明模板（二级，4 个按钮）=====
  template: {
    title: '设计说明模板',
    items: [
      { label: '住宅', type: 'menu', target: 'residential' },
      { label: '公建', type: 'menu', target: 'public' },
      { label: '工业', type: 'menu', target: 'industrial' },
      { label: '其他', type: 'menu', target: 'other' },
    ],
  },

  // 住宅（三级，8）
  residential: {
    title: '住宅',
    items: [
      { label: '别墅', type: 'txt', file: '模板/住宅/villa.txt' },
      { label: '3-11层住宅', type: 'txt', file: '模板/住宅/3-11FloorBuilding.txt' },
      { label: '12-18层住宅', type: 'txt', file: '模板/住宅/12-18FloorBuilding.txt' },
      { label: '19-33层住宅', type: 'txt', file: '模板/住宅/19-33FloorBuilding.txt' },
      { label: '幼儿园', type: 'txt', file: '模板/住宅/kinder.txt' },
      { label: '配套公建', type: 'txt', file: '模板/住宅/SupportPublicBuild.txt' },
      { label: '便利店', type: 'txt', file: '模板/住宅/store.txt' },
      { label: '地下车库', type: 'txt', file: '模板/住宅/UndergroundGarage.txt' },
    ],
  },

  // 公建（三级，5）
  public: {
    title: '公建',
    items: [
      { label: '办公', type: 'menu', target: 'office' },
      { label: '商业', type: 'menu', target: 'commercial' },
      { label: '学校', type: 'menu', target: 'school' },
      { label: '养老', type: 'menu', target: 'elderly' },
      { label: '医院', type: 'menu', target: 'hospital' },
    ],
  },

  office: {
    title: '办公',
    items: [
      { label: '多层办公楼', type: 'txt', file: '模板/公建/办公/LowRiseOfficeBuilding.txt' },
      { label: '高层办公楼', type: 'txt', file: '模板/公建/办公/HighRiseOfficeBuilding.txt' },
    ],
  },

  commercial: {
    title: '商业',
    items: [
      { label: '酒店', type: 'txt', file: '模板/公建/商业/hotel.txt' },
      { label: '商业网点', type: 'txt', file: '模板/公建/商业/CommercialOutlets.txt' },
      { label: '游客中心', type: 'txt', file: '模板/公建/商业/TouristCenter.txt' },
      { label: '消防改造', type: 'txt', file: '模板/公建/商业/FireAlteration.txt' },
    ],
  },

  school: {
    title: '学校',
    items: [
      { label: '教学楼', type: 'txt', file: '模板/公建/学校/TeachingBuilding.txt' },
      { label: '实验楼', type: 'txt', file: '模板/公建/学校/LaboratoryBuilding.txt' },
      { label: '宿舍楼', type: 'txt', file: '模板/公建/学校/DormitoryBuilding.txt' },
      { label: '学校综合楼', type: 'txt', file: '模板/公建/学校/SchoolComplex.txt' },
      { label: '后勤服务楼', type: 'txt', file: '模板/公建/学校/LogisticsBuilding.txt' },
      { label: '看台', type: 'txt', file: '模板/公建/学校/grandstand.txt' },
    ],
  },

  elderly: {
    title: '养老',
    items: [
      { label: '养老院', type: 'txt', file: '模板/公建/养老/NursingHome.txt' },
      { label: '养老公寓', type: 'txt', file: '模板/公建/养老/ElderlyApartment.txt' },
    ],
  },

  hospital: {
    title: '医院',
    items: [
      { label: '门诊楼', type: 'txt', file: '模板/公建/医院/OutpatientBuilding.txt' },
      { label: '急诊楼', type: 'txt', file: '模板/公建/医院/EmergencyBuilding.txt' },
      { label: '住院楼', type: 'txt', file: '模板/公建/医院/InpatientBuilding.txt' },
      { label: '医技楼', type: 'txt', file: '模板/公建/医院/TechnicalBuilding.txt' },
      { label: '康复楼', type: 'txt', file: '模板/公建/医院/RehabBuilding.txt' },
      { label: '医院综合楼', type: 'txt', file: '模板/公建/医院/HospitalComplex.txt' },
      { label: '传染病医院', type: 'txt', file: '模板/公建/医院/InfectionHospital.txt' },
      { label: '改造项目', type: 'txt', file: '模板/公建/医院/HospitalRenovationProject.txt' },
    ],
  },

  // 工业（三级，5）
  industrial: {
    title: '工业',
    items: [
      { label: '厂房', type: 'menu', target: 'factory' },
      { label: '库房', type: 'menu', target: 'warehouse' },
      { label: '粮库', type: 'menu', target: 'granary' },
      { label: '变电所', type: 'txt', file: '模板/工业/substation.txt' },
      { label: '温室大棚', type: 'txt', file: '模板/工业/greenhouse.txt' },
    ],
  },

  factory: {
    title: '厂房',
    items: [
      { label: '甲类厂房', type: 'txt', file: '模板/工业/厂房/class_a_factory_building.txt' },
      { label: '乙类厂房', type: 'txt', file: '模板/工业/厂房/class_b_factory_building.txt' },
      { label: '丙类厂房', type: 'txt', file: '模板/工业/厂房/class_c_factory_building.txt' },
      { label: '丁类厂房', type: 'txt', file: '模板/工业/厂房/class_d_factory_building.txt' },
      { label: '戊类厂房', type: 'txt', file: '模板/工业/厂房/class_e_factory_building.txt' },
    ],
  },

  warehouse: {
    title: '库房',
    items: [
      { label: '甲类库房', type: 'txt', file: '模板/工业/库房/class_a_warehouse.txt' },
      { label: '乙类库房', type: 'txt', file: '模板/工业/库房/class_b_warehouse.txt' },
      { label: '丙类库房', type: 'txt', file: '模板/工业/库房/class_c_warehouse.txt' },
      { label: '丁类库房', type: 'txt', file: '模板/工业/库房/class_d_warehouse.txt' },
      { label: '戊类库房', type: 'txt', file: '模板/工业/库房/class_e_warehouse.txt' },
    ],
  },

  granary: {
    title: '粮库',
    items: [
      { label: '平房仓', type: 'txt', file: '模板/工业/粮库/barn_shed.txt' },
      { label: '干粮发放清理塔', type: 'txt', file: '模板/工业/粮库/grain_cleaning_tower.txt' },
      { label: '湿粮发放清理塔', type: 'txt', file: '模板/工业/粮库/wet_grain_distribution_cleaning_tower.txt' },
    ],
  },

  // 其他（三级，8）
  other: {
    title: '其他',
    items: [
      { label: '食堂', type: 'txt', file: '模板/其他/canteen.txt' },
      { label: '门卫室', type: 'txt', file: '模板/其他/guard_room.txt' },
      { label: '热力交换站', type: 'txt', file: '模板/其他/heat_exchange_station.txt' },
      { label: '室外供热管网', type: 'txt', file: '模板/其他/outdoor_heat_pipeline_network.txt' },
      { label: '泵房', type: 'txt', file: '模板/其他/pump_house.txt' },
      { label: '公厕', type: 'txt', file: '模板/其他/toilet.txt' },
      { label: '变压器站', type: 'txt', file: '模板/其他/transformer_substation.txt' },
      { label: '垃圾转运站', type: 'txt', file: '模板/其他/waste_transfer_station.txt' },
    ],
  },

  // ===== 专项设计说明（二级，6 个按钮）=====
  specialized: {
    title: '专项设计说明',
    items: [
      { label: '冷热源', type: 'menu', target: 'specCooling' },
      { label: '供暖系统', type: 'menu', target: 'specHeating' },
      { label: '空调系统', type: 'menu', target: 'specAircon' },
      { label: '防烟系统', type: 'menu', target: 'specSmokeP' },
      { label: '排烟系统', type: 'menu', target: 'specSmokeE' },
      { label: '人防', type: 'menu', target: 'specCivilD' },
    ],
  },

  specCooling: {
    title: '冷热源',
    items: [
      { label: '空气源热泵机组', type: 'spec', file: '专项/冷热源/空气源热泵机组.txt' },
      { label: '地源热泵机组', type: 'spec', file: '专项/冷热源/地源热泵机组.txt' },
      { label: '燃气壁挂炉', type: 'spec', file: '专项/冷热源/燃气壁挂炉.txt' },
    ],
  },

  specHeating: {
    title: '供暖系统',
    items: [
      { label: '暖气片', type: 'spec', file: '专项/供暖系统/暖气片.txt' },
      { label: '地板辐射供暖', type: 'spec', file: '专项/供暖系统/地板辐射供暖.txt' },
      { label: '蓄热式电供暖散热器', type: 'spec', file: '专项/供暖系统/蓄热式电供暖散热器.txt' },
      { label: '干式工法地板辐射供暖', type: 'spec', file: '专项/供暖系统/干式工法地板辐射供暖.txt' },
      { label: '碳纤维电热地面辐射供暖', type: 'spec', file: '专项/供暖系统/碳纤维电热地面辐射供暖.txt' },
      { label: '地板辐射+散热器供暖', type: 'spec', file: '专项/供暖系统/地板辐射+散热器供暖.txt' },
    ],
  },

  specAircon: {
    title: '空调系统',
    items: [
      { label: '多联机', type: 'spec', file: '专项/空调系统/多联机.txt' },
      { label: '恒温恒湿空调', type: 'spec', file: '专项/空调系统/恒温恒湿空调.txt' },
      { label: '风机盘管+新风', type: 'spec', file: '专项/空调系统/风机盘管+新风.txt' },
    ],
  },

  specSmokeP: {
    title: '防烟系统',
    items: [
      { label: '自然防烟系统', type: 'spec', file: '专项/防烟系统/自然防烟系统.txt' },
      { label: '机械防烟系统', type: 'spec', file: '专项/防烟系统/机械防烟系统.txt' },
    ],
  },

  specSmokeE: {
    title: '排烟系统',
    items: [
      { label: '自然排烟系统', type: 'spec', file: '专项/排烟系统/自然排烟系统.txt' },
      { label: '机械排烟系统', type: 'spec', file: '专项/排烟系统/机械排烟系统.txt' },
    ],
  },

  specCivilD: {
    title: '人防',
    items: [
      { label: '应急避难场所', type: 'spec', file: '专项/人防/应急避难场所.txt' },
      { label: '柴油发电机房', type: 'spec', file: '专项/人防/柴油发电机房.txt' },
      { label: '甲类二等人员掩蔽所', type: 'spec', file: '专项/人防/甲类二等人员掩蔽所.txt' },
      { label: '乙类二等人员掩蔽所', type: 'spec', file: '专项/人防/乙类二等人员掩蔽所.txt' },
    ],
  },

  // ===== 暖通详图（二级，6 个按钮）=====
  details: {
    title: '暖通详图',
    items: [
      { label: '供暖系统', type: 'menu', target: 'heating' },
      { label: '空调系统', type: 'menu', target: 'aircon' },
      { label: '通风系统', type: 'menu', target: 'ventilation' },
      { label: '人防工程', type: 'menu', target: 'civilDefense' },
      { label: '设计专篇', type: 'menu', target: 'specialSection' },
      { label: '其他详图', type: 'menu', target: 'misc' },
    ],
  },

  heating: {
    title: '供暖系统',
    items: [
      { label: '热力入口', type: 'pdf', file: '暖通详图/PDF/供暖系统/热力入口.pdf' },
      { label: '散热器', type: 'pdf', file: '暖通详图/PDF/供暖系统/散热器.pdf' },
      { label: '地板采暖（一）', type: 'pdf', file: '暖通详图/PDF/供暖系统/地板采暖（一）.pdf' },
      { label: '地板采暖（二）', type: 'pdf', file: '暖通详图/PDF/供暖系统/地板采暖（二）.pdf' },
    ],
  },

  aircon: {
    title: '空调系统',
    items: [
      { label: '风机盘管', type: 'pdf', file: '暖通详图/PDF/空调系统/风机盘管.pdf' },
      { label: '空调机组（一）', type: 'pdf', file: '暖通详图/PDF/空调系统/空调机组（一）.pdf' },
      { label: '空调机组（二）', type: 'pdf', file: '暖通详图/PDF/空调系统/空调机组（二）.pdf' },
      { label: '净化空调（一）', type: 'pdf', file: '暖通详图/PDF/空调系统/净化空调（一）.pdf' },
      { label: '净化空调（二）', type: 'pdf', file: '暖通详图/PDF/空调系统/净化空调（二）.pdf' },
      { label: '净化空调（三）', type: 'pdf', file: '暖通详图/PDF/空调系统/净化空调（三）.pdf' },
      { label: '净化空调（四）', type: 'pdf', file: '暖通详图/PDF/空调系统/净化空调（四）.pdf' },
    ],
  },

  ventilation: {
    title: '通风系统',
    items: [
      { label: '风管安装（一）', type: 'pdf', file: '暖通详图/PDF/通风系统/风管安装（一）.pdf' },
      { label: '风管安装（二）', type: 'pdf', file: '暖通详图/PDF/通风系统/风管安装（二）.pdf' },
      { label: '风管安装（三）', type: 'pdf', file: '暖通详图/PDF/通风系统/风管安装（三）.pdf' },
      { label: '风机风口（一）', type: 'pdf', file: '暖通详图/PDF/通风系统/风机风口（一）.pdf' },
      { label: '风机风口（二）', type: 'pdf', file: '暖通详图/PDF/通风系统/风机风口（二）.pdf' },
      { label: '风机风口（三）', type: 'pdf', file: '暖通详图/PDF/通风系统/风机风口（三）.pdf' },
      { label: '风机风口（四）', type: 'pdf', file: '暖通详图/PDF/通风系统/风机风口（四）.pdf' },
      { label: '粮库通风（一）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（一）.pdf' },
      { label: '粮库通风（二）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（二）.pdf' },
      { label: '粮库通风（三）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（三）.pdf' },
      { label: '粮库通风（四）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（四）.pdf' },
      { label: '粮库通风（五）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（五）.pdf' },
      { label: '粮库通风（六）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（六）.pdf' },
      { label: '粮库通风（七）', type: 'pdf', file: '暖通详图/PDF/通风系统/粮库通风（七）.pdf' },
    ],
  },

  civilDefense: {
    title: '人防工程',
    items: [
      { label: '移动电站', type: 'pdf', file: '暖通详图/PDF/人防工程/移动电站.pdf' },
      { label: '二等人员掩蔽所（一）', type: 'pdf', file: '暖通详图/PDF/人防工程/二等人员掩蔽所（一）.pdf' },
      { label: '二等人员掩蔽所（二）', type: 'pdf', file: '暖通详图/PDF/人防工程/二等人员掩蔽所（二）.pdf' },
    ],
  },

  specialSection: {
    title: '设计专篇',
    items: [
      { label: '绿建专篇（一）', type: 'pdf', file: '暖通详图/PDF/设计专篇/绿建专篇（一）.pdf' },
      { label: '绿建专篇（二）', type: 'pdf', file: '暖通详图/PDF/设计专篇/绿建专篇（二）.pdf' },
      { label: '装配式专篇（一）', type: 'pdf', file: '暖通详图/PDF/设计专篇/装配式专篇（一）.pdf' },
      { label: '装配式专篇（二）', type: 'pdf', file: '暖通详图/PDF/设计专篇/装配式专篇（二）.pdf' },
      { label: '抗震专篇（一）', type: 'pdf', file: '暖通详图/PDF/设计专篇/抗震专篇（一）.pdf' },
      { label: '抗震专篇（二）', type: 'pdf', file: '暖通详图/PDF/设计专篇/抗震专篇（二）.pdf' },
      { label: '抗震专篇（三）', type: 'pdf', file: '暖通详图/PDF/设计专篇/抗震专篇（三）.pdf' },
      { label: '抗震专篇（四）', type: 'pdf', file: '暖通详图/PDF/设计专篇/抗震专篇（四）.pdf' },
      { label: '抗震专篇（五）', type: 'pdf', file: '暖通详图/PDF/设计专篇/抗震专篇（五）.pdf' },
    ],
  },

  misc: {
    title: '其他详图',
    items: [
      { label: '图纸目录', type: 'pdf', file: '暖通详图/PDF/其他详图/图纸目录.pdf' },
      { label: '图例（一）', type: 'pdf', file: '暖通详图/PDF/其他详图/图例（一）.pdf' },
      { label: '图例（二）', type: 'pdf', file: '暖通详图/PDF/其他详图/图例（二）.pdf' },
      { label: '图例（三）', type: 'pdf', file: '暖通详图/PDF/其他详图/图例（三）.pdf' },
      { label: '图例（四）', type: 'pdf', file: '暖通详图/PDF/其他详图/图例（四）.pdf' },
      { label: '图例（五）', type: 'pdf', file: '暖通详图/PDF/其他详图/图例（五）.pdf' },
      { label: '室内设计参数', type: 'pdf', file: '暖通详图/PDF/其他详图/室内设计参数.pdf' },
      { label: '室外设计参数', type: 'pdf', file: '暖通详图/PDF/其他详图/室外设计参数.pdf' },
      { label: '设备表', type: 'pdf', file: '暖通详图/PDF/其他详图/设备表.pdf' },
    ],
  },

  // ===== 产品样本（二级，4 个 PDF）=====
  products: {
    title: '产品样本',
    items: [
      { label: '装配式干式工法地暖', type: 'pdf', file: '产品样本/装配式干式工法地暖.pdf' },
      { label: 'YZ装配式产品', type: 'pdf', file: '产品样本/YZ装配式产品.pdf' },
      { label: '资质合订本 全套', type: 'pdf', file: '产品样本/资质合订本 全套.pdf' },
      { label: '邯郸市拓金金属制品有限公司企业画册', type: 'pdf', file: '产品样本/邯郸市拓金金属制品有限公司企业画册.pdf' },
    ],
  },
};

// ==========================================================================
// 字段定义 — patterns 数组方案，详见 URS.md F2.2
//
// 每条 pattern 必须 capture 三组：(前缀)(数值)(后缀)
// 检测算法：依次试 patterns 数组，第一条命中即用，记下 matchedPattern
// 替换算法：用 matchedPattern 做首处替换（无 /g flag），保留前后缀只换数值
//
// 关键设计原则：
// 1) 所有 pattern 不带 /g flag — 只匹配/替换首处，避免误改描述性引用
// 2) patterns 顺序敏感：更具体的写法（如「空调面积冷指标」）必须排在前面
// 3) 三组捕获约定不可破坏 — 主流程依赖固定的 group 索引
// ==========================================================================
const FIELDS = [
  {
    key: 'buildingArea',
    label: '建筑面积',
    unit: '㎡',
    required: true,
    patterns: [
      /(建筑面积为)(\d+(?:\.\d+)?)\s*(㎡|平方米)/,
      /(项目总建筑面积[：:])(\d+(?:\.\d+)?)\s*(㎡|平方米)/,  // FireAlteration 消防改造
      /(轴线面积为)(\d+(?:\.\d+)?)\s*(㎡|平方米)/,           // greenhouse 温室大棚
    ],
  },
  {
    key: 'buildingHeight',
    label: '建筑高度',
    unit: 'm',
    required: true,
    patterns: [
      /(建筑高度为)(\d+(?:\.\d+)?)\s*(m|米)/,
      /(建筑高度)(\d+(?:\.\d+)?)\s*(m|米)/,  // FireAlteration 无"为"
    ],
  },
  {
    key: 'floorsAbove',
    label: '地上层数',
    unit: '层',
    required: true,
    patterns: [
      /(地上)(\d+)(层)/,
      /(地上共)(\d+)(层)/,  // FireAlteration
    ],
  },
  {
    key: 'floorsBelow',
    label: '地下层数',
    unit: '层',
    required: false,
    patterns: [
      /(地下)(\d+)(层)/,
      /(地下共)(\d+)(层)/,
    ],
  },
  {
    key: 'heatLoad',
    label: '总热负荷',
    unit: 'kW',
    required: false,
    patterns: [
      /(总?热负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/,
    ],
  },
  {
    key: 'heatIndex',
    label: '热指标',
    unit: 'W/㎡',
    required: false,
    patterns: [
      /(热指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/,
    ],
  },
  {
    key: 'coolLoad',
    label: '总冷负荷',
    unit: 'kW',
    required: false,
    patterns: [
      /(总冷负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/,
      /(空调冷负荷[：:])(\d+(?:\.\d+)?)\s*([kK][wW])/,  // HospitalRenovationProject 医院改造
    ],
  },
  {
    key: 'coolIndex',
    label: '冷指标',
    unit: 'W/㎡',
    required: false,
    patterns: [
      /(空调面积冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/,  // 必须先尝试，否则会被「冷指标」子串吞掉
      /(冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/,
    ],
  },
  {
    key: 'heatingArea',
    label: '采暖面积',
    unit: '㎡',
    required: false,
    patterns: [
      /(采暖面积（计算建筑面积）[：:])(\d+(?:\.\d+)?)(㎡)/,
    ],
  },
  {
    key: 'acArea',
    label: '空调面积',
    unit: '㎡',
    required: false,
    patterns: [
      /(空调面积（计算建筑面积）[：:])(\d+(?:\.\d+)?)(㎡)/,
    ],
  },
];
