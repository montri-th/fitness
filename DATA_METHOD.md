# Data and method

ข้อมูลและวิธีของ CityMETER · Fitness รุ่น 0.3.1 (ตัวเลขตามรอบข้อมูล 1 ม.ค. 2570; ชีตวิจัยเริ่มตรวจแหล่ง 26 ต.ค. 2569) ป้ายหลักฐานตาม Landometer Master Brand Brief v0.5.3 §3.7: **Observed fact** · **Inference** · **Hypothesis** · **Owner-stated** · **Project evidence** ตัวเลขทุกตัวในเอกสารนี้มาจากไฟล์ใน repository และอ้าง field path ได้ (`data/fitness.json` เว้นแต่ระบุไฟล์อื่น)

## 1. แหล่งข้อมูลและวันที่

| ชั้น | แหล่ง | วันที่ | ไฟล์ในเดโม |
|---|---|---|---|
| สาขา แบรนด์ บริษัท | ชีต “CityMETER Fitness Thailand — Research Master 2026-10-26” (ไฟล์ภายใน ไม่อยู่ใน repository; SHA-256 ของไฟล์ export ที่ใช้สร้างอยู่ใน `meta.exportSha256` = `31a1f6c6…bb1d9b`, export .xlsx วันที่ 1 ม.ค. 2570) แท็บ `01_BRANDS` · `02_STORES` · `07_SHOPPING_CENTERS` · `11_COMPANIES` · `12_RELATIONSHIPS` · `14_NETWORK_COVERAGE` · `16_BRAND_LOGOS` | 26 ต.ค. – 31 ธ.ค. 2569 (`cols.checked` บอกรายแถว) | `data/fitness.json` |
| หลักฐานรายสาขา | หน้าทางการของแต่ละแบรนด์: หน้าสาขา เว็บไซต์ หน้าค้นหาสาขา โซเชียลทางการ LINE OA หรือประกาศ — ลิงก์สาธารณะ https ต่อแถว (`urls[cols.url]`) | ตามวันตรวจของแถว | `cols.url`, `cols.source` (`vocab.sourceTypes`) |
| ศูนย์การค้า | ทะเบียน Shopping Center ของ CityMETER (แท็บ `07_SHOPPING_CENTERS` ของชีต: uuid ของ CityMETER, รหัสภายนอก, จุดอ้างอิง) · ศูนย์ที่แท็บนี้ไม่มีอ่านจาก snapshot สาธารณะของทะเบียน `montri-th/shoppingcenter@2eb5532` (asOf 26 ต.ค. 2569, hash ทุกไฟล์ที่อ่านรวมใน `meta.registry.files`) และรอบ 1 ม.ค. 2570 อ่านทะเบียนฉบับวันนั้น (`meta.registry.laterRound`) — 138 แห่ง | ตามชีต / ตาม commit | `venues[]` (`from`: `07` หรือ `registry`) |
| โลโก้แบรนด์ | แท็บ `16_BRAND_LOGOS` และคลังโลโก้ของทีมวิจัย (ไฟล์ตรวจ SHA-256 กับแท็บทุกไฟล์) | ตรวจ 29 ต.ค. 2569 | `data/brand-logos.json`, `assets/brand-logos/` |
| โลโก้ศูนย์การค้า | แท็บ `10_VENUE_LOGOS` ของทะเบียน Shopping Center (snapshot เดียวกัน) เฉพาะศูนย์ที่ผูกในชุดนี้ ไบต์เดิม | ตาม snapshot | `data/venue-logos.json`, `assets/venue-logos/` |
| ขอบเขตเขต/อำเภอ และจังหวัด | CityMETER production (รหัส ชื่อไทย areaSqm) อ่านใหม่ 29 ต.ค. 2569 · เส้นขอบเขตจาก `montri-th/pharmacy@98d9035` ซึ่งดึง production SUBDISTRICT geometry เมื่อ 23 ต.ค. 2569 แล้วรวมเป็นเขต/อำเภอ (พิกัดไม่เปลี่ยน) | 23 และ 29 ต.ค. 2569 | `data/area-index.json`, `data/frames/{CODE}.json`, `data/provinces.geojson`, `data/boundary-receipts.json` |
| ชื่ออังกฤษของเขต/อำเภอ/ตำบล | OpenGISData-Thailand `districts.geojson` / `subdistricts.geojson` @ `fafcea1` (CC BY 4.0, อ้าง DOPA) — ใช้อ่านที่อยู่ภาษาอังกฤษเท่านั้น ไม่ใช้เป็นขอบเขต | ตาม commit | `area-index.json → metadata.englishNames` |
| แผนที่ฐานและมวลอาคารเมือง | OpenFreeMap (OpenMapTiles schema, © OpenStreetMap contributors) | โหลดตอนเปิดหน้า | ไม่มีไฟล์ใน repository |

**สถานะของชีต (Observed fact, `meta.sheetStatus = research_master`):** ชีตเป็นทะเบียนวิจัยที่เจ้าของสั่งให้รวบรวม (108 ชื่อที่เจ้าของยืนยัน + 17 ชื่อเดิมที่ตามตรวจเพิ่ม + 1 แบรนด์ในเครือที่มีหลักฐานในไทย + 12 แบรนด์ที่เพิ่มในรอบเติมความครอบคลุม 31 ธ.ค. 2569 = 138 แบรนด์, `brands[].origin`) ชีตเองเตือนว่าก่อนนำไปนับอุปทานต้องตรวจรูปแบบบริการ ตัวตนสาขา วันที่ข้อมูล และแยกแถวประกาศเปิดออก เดโมนี้แยกสถานะตามข้อนั้นและให้กรองรูปแบบได้ แต่ **ไม่ใช่การรับรองว่าข้อมูลพร้อมใช้เชิงพาณิชย์** และไม่ใช่สำมะโนฟิตเนสทั้งประเทศ

**การตรวจตัวเลขหัวตาราง (Observed fact, `meta.readmeCheck`):** สคริปต์สร้างข้อมูลหยุดทันทีถ้าตัวเลขที่ได้ไม่ตรงกับตัวเลขในแท็บ README ของชีตเอง — 138 แบรนด์ · 800 แถวใน `02_STORES` · 627 แถวที่ต้นทางยังแสดงบริการ · 398 แถวที่มีพิกัดในชีต · 50 บริษัท/กลุ่ม · 54 ความสัมพันธ์ในชีต (เผยแพร่กราฟระดับแบรนด์และบริษัท 44 บริษัท/กลุ่ม และ 48 ความสัมพันธ์) และจำนวนแถวต่อแบรนด์ต้องตรงกับ `14_NETWORK_COVERAGE.observed_pos_rows` ทุกแบรนด์

## 2. หน่วยข้อมูลและหน่วยนับ

หนึ่งแถว = หนึ่งแถวของ `02_STORES` คือ **การพบสาขาหนึ่งในแหล่งที่ตรวจสอบ** (`meta.unit.row`) ไม่ใช่ผลตรวจภาคสนาม เดโมไม่รวม แยก หรือย้ายแถวใด id ของแถวคือ id ของชีตเอง (`POS-FIT-…`)

| สถานะในเดโม (`vocab.status`) | แถว | สถานะในชีต (`statusRaw`) |
|---|---:|---|
| `listed` · เปิดตามแหล่ง | 627 | `source_listed` — แหล่งที่ตรวจสอบยังระบุสาขา ณ วันตรวจ |
| `announced` · ประกาศเปิด | 20 | `announced_opening_soon` 14 · `announced_coming_soon` 3 · `announced_presale` 2 · `announced_opening_date_today` 1 |
| `closed` · ปิดแล้ว | 2 | `permanently_closed` 1 · `closed_official` 1 |
| `review` · ต้องตรวจสถานะ | 151 | `source_status_unknown` 148 · `primary_network_listed_location_unresolved` 1 · `official_profile_listed_source_conflict` 1 · `primary_listed_detail_refresh_pending` 1 |

**หน่วยนับ (สัญญาของผลิตภัณฑ์, `js/model.js#unitWords`, `filterRows`):**

- ค่าเริ่มต้นนับเฉพาะ `listed` เรียกว่า **“สาขา”** — สาขาที่แหล่งที่ตรวจสอบยังระบุ ณ วันตรวจ (ไม่ได้ยืนยันว่าเปิดประตูทุกวัน)
- สถานะอื่นเลือกได้จากตัวกรอง “สถานะ” และทุกคำเปลี่ยนเป็น **“รายการ”** ไม่บวกเข้ากับจำนวนสาขา หน้าแรกบอกจำนวนสถานะอื่นของตัวกรองเดียวกันไว้หนึ่งบรรทัด (“ไม่รวมในตัวเลข: ประกาศเปิด 19 · ปิดแล้ว 2 · ต้องตรวจสถานะ 5 รายการ”)
- `all` · ทุกสถานะ = 800 รายการ ใช้ดูภาพรวมเท่านั้น ไม่ใช่จำนวนสาขาที่เปิด
- ชุดข้อมูลครอบคลุม **138 แบรนด์ที่คัดไว้** (133 แบรนด์มีสาขาที่เปิดตามแหล่ง) กับ **ยิมหรือสตูดิโออิสระ 314 แห่ง** (190 แห่งเปิดตามแหล่ง) ที่มีแหล่งระบุ ทุกตัวเลขจึงหมายถึง “สาขาในชุดข้อมูล” ไม่ใช่จำนวนฟิตเนสทั้งหมดในพื้นที่ ไม่ใช่ส่วนแบ่งตลาด ไม่ใช่ความจุหรือจำนวนสมาชิก

## 3. พื้นที่ของสาขา (เขต/อำเภอ)

หน่วยวิเคราะห์คือ **เขต/อำเภอของ CityMETER production** (รหัส DOPA 4 หลัก, 928 พื้นที่) เพราะแหล่งทางการของแบรนด์ส่วนใหญ่ให้ที่อยู่ ไม่ให้พิกัด และที่อยู่ระบุถึงเขต/อำเภอได้บ่อยกว่าถึงแขวง/ตำบล พื้นที่ของแถวถูกจับคู่ตอนสร้างข้อมูลเพียงครั้งเดียว (`cols.district`, `cols.admin`) แอปไม่ย้ายแถวจากจุดหรือชื่อร้านภายหลัง

| วิธี (`vocab.admin`) | ทุกแถว | เปิดตามแหล่ง | ความหมาย |
|---|---:|---:|---|
| `point` | 357 | 231 | จุดของแถวเองตกในขอบเขตเขต/อำเภอ — แถวของรุ่นแรก จุดที่อยู่ใกล้ขอบไม่เกิน 150 ม. ตรวจซ้ำกับ production SUBDISTRICT geometry ความละเอียดเต็ม (`data/boundary-receipts.json → geometry`, 44 ใบ) · แถวของรอบ 1 ม.ค. 2570 ใช้ขอบเขตที่หน้าเว็บวาด (`data/frames`) |
| `host` | 160 | 152 | แถวที่ชีตผูกกับศูนย์การค้าในทะเบียน CityMETER ด้วย venue id → จุดอ้างอิงของศูนย์ → เขต/อำเภอ (ศูนย์ใน `07_SHOPPING_CENTERS`: สคริปต์ยืนยันว่าเขตตรงกับเขตที่ชีตระบุ · ศูนย์จาก snapshot ของทะเบียน: จุดเป็นตัวตัดสิน และรายงานเมื่อรหัสเขตในทะเบียนต่าง — Central Rama 9 ทะเบียนระบุ 1026 จุดตกห้วยขวาง 1017 · Lasalle’s Avenue ทะเบียนระบุ 1101 จุดตกบางนา 1047) |
| `address` | 176 | 168 | อ่านจากที่อยู่ของแถวเอง (`scripts/admin_text.py` · รอบ 1 ม.ค. 2570 ใช้กติกา marker และ trailing ใน `scripts/add-branches.py`) — `marker` 72 คำว่าเขต/อำเภอ/แขวง/ตำบล หรือ District/Khet/Amphoe/Tambon · `pair` 55 คำบริหารสองคำขึ้นไปที่ชี้เขตเดียวกัน · `trailing` 45 คำเขต/อำเภอคำเดียวที่ปิดท้ายที่อยู่ในจังหวัดที่ทราบ · `mueang` 4 คำว่า Mueang/เมือง ในจังหวัดที่ทราบ → อำเภอเมือง |
| `province` | 68 | 46 | ระบุได้แค่จังหวัด (จากชีต หรือจากจังหวัด/รหัสไปรษณีย์ที่อยู่ในจังหวัดเดียว) — นับในจังหวัดและยอดรวม ไม่อยู่ในสีของเขต/อำเภอใด |
| `conflict` | 1 | 1 | จังหวัดในชีตไม่ตรงกับที่อยู่ของแถวเอง (`meta.conflicts`: Jetts Rest Park Suvarnabhumi — ชีตระบุตราด ที่อยู่ชี้สมุทรปราการ) — ไม่วางในพื้นที่ใด รายงานไว้ ไม่เลือกข้างเอง |
| `none` | 38 | 29 | ไม่มีจังหวัดในแถว — นับในยอดรวมและบอกเป็น “ไม่ระบุจังหวัด” |

กติกาการอ่านที่อยู่ (Observed fact ในโค้ด, `scripts/admin_text.py`):

- ใช้ชื่อจากแหล่งเดียวกับรหัส: ชื่อไทยและรหัสจาก production base info · ชื่ออังกฤษจาก production และ OpenGISData (เฉพาะเมื่อรหัสและชื่อไทยตรงกัน) · ตัวสะกดอังกฤษเทียบด้วยโครงเสียง (เช่น th→t, ph→p, Sri→Si) ไม่ใช้ fuzzy match
- ทุกคำบริหารในที่อยู่ต้องสอดคล้องกับเขตเดียวกัน (คำแขวง/ตำบลต้องอยู่ในเขตนั้น) ถ้าขัดกันหรือกำกวม (ชื่อซ้ำหลายเขต เขตที่ยุบแล้ว) แถวนั้นหยุดที่จังหวัด
- คำบริหารคำเดียวที่ไม่ได้ปิดท้ายหรือไม่มีจังหวัดกำกับ ไม่ใช้จับคู่ (เช่น ชื่อสถานี BTS หรือชื่อย่านที่ซ้ำกับตำบลในจังหวัดอื่น)
- รหัสไปรษณีย์ใช้บอกจังหวัดเท่านั้น และเฉพาะรหัสที่อยู่ในจังหวัดเดียว ไม่ใช้บอกเขต/อำเภอ
- ชื่อร้านไม่ใช่ข้อมูลพื้นที่ — ไม่เคยใช้ชื่อสาขาหรือชื่อย่านในชื่อร้านจับคู่พื้นที่

**สรุปสาขาที่เปิดตามแหล่ง (Observed fact):** 551 จาก 627 สาขาระบุเขต/อำเภอได้ (103 เขต/อำเภอ, 38 จังหวัด) · 46 ระบุได้แค่จังหวัด · 29 ไม่ระบุจังหวัด · 1 จังหวัดขัดกัน · ทุกหน้าที่จัดอันดับพื้นที่บอกจำนวนที่ไม่อยู่ในอันดับไว้ด้วย

## 4. พิกัด

- 517 แถวมีจุด: 319 จุดของร้านใน OpenStreetMap (`openstreetmap_point` อ่านวันที่ 24 พ.ย. 2569) · 27 จุดที่แหล่งของสาขาเผยแพร่ (`store_source_point` · `operator_published_map_destination_point` · `official_social_profile_map_point_historical`) · 11 จุดอ้างอิงของอาคารที่สาขาตั้งอยู่ (`external_host_reference_point`) และ 160 แถวที่ใช้จุดอ้างอิงของศูนย์การค้าในทะเบียน CityMETER (`host_registry_reference_point` — จุดของศูนย์ ไม่ใช่ทางเข้าสาขา) · แถวที่มีจุดของตัวเองและผูกศูนย์การค้าด้วย (4 แถว) ใช้จุดของตัวเอง — Physique 57 Bangkok ที่ผูกกับ Erawan Bangkok มีจุดของแหล่งห่างจุดของศูนย์ 688 ม. (Observed fact; รายงานทีมวิจัยตรวจจุดของแหล่ง)
- สาขา The Fitness Platinum Bangna ใช้จุดอ้างอิงอาคาร AIA East Gateway (`external_host_reference_point`) จาก [© OpenStreetMap contributors (ODbL)](https://www.openstreetmap.org/copyright) ข้อมูลผู้ดำเนินการรายสาขาอยู่ในชีตวิจัย
- แถวที่ไม่มีจุดไม่มีหมุดบนแผนที่ แต่ยังนับในเขต/อำเภอของตัวเอง ไม่มีการสร้างพิกัดจากที่อยู่หรือชื่อ (no geocoding)
- จุดไม่ได้ถูกปรับ ปัด หรือย้าย เว้นแต่การแยกหมุดที่ซ้อนกันบนจอ (ระยะบนจอเท่านั้น จุดจริงคงเดิม มีเส้นโยงกลับ)

## 5. ขอบเขตพื้นที่

- `data/area-index.json`: เขต/อำเภอ 928 และจังหวัด 77 จาก production base info — รหัส ชื่อไทย areaSqm ของ production จุดวางป้ายและ bbox (ไม่มี geometry) ใบรับ 78 ใบ digest `34abca05…77bd` (`data/boundary-receipts.json → baseSha256`, ตรงกับ `area-index.json → metadata.receiptsSha256` และ `fitness.json → meta.boundaries.receiptsSha256`)
- `data/frames/{CODE}.json`: เส้นขอบเขตเขต/อำเภอรายจังหวัด (77 ไฟล์, รวม 928) คัดจาก `montri-th/pharmacy@98d9035` ซึ่งดึง production SUBDISTRICT geometry 7,436 แขวง/ตำบล (ใบรับ 7,514 ใบใน repository นั้น) ลดจุดเพื่อแสดงผลแล้วรวมเป็นเขต/อำเภอ — ใช้แสดงผลและนำทางเท่านั้น ไม่ใช่ขอบเขตทางการ
- `data/provinces.geojson`: กรอบจังหวัดสำหรับมุมมองทั้งประเทศ คัดจากแหล่งเดียวกันโดยไม่แก้ไข
- แอปโหลดเส้นขอบเขตทีละจังหวัดตามที่ต้องใช้ (`js/frames.js`) ไม่โหลดทั้ง 77 ไฟล์ตั้งแต่เปิดหน้า

## 6. ตัวชี้วัดและการจัดระดับสี

- **จำนวน (LDS `count`)** ต่อเขต/อำเภอ ต่อจังหวัด และต่อช่องของตารางเมทริกซ์ — เป็นผลรวม ไม่มีตัวหาร **ไม่วาดความหนาแน่นต่อพื้นที่หรือต่อประชากร** เพราะชุดข้อมูลครอบคลุมเฉพาะแบรนด์ที่คัดไว้กับยิมอิสระที่มีแหล่งระบุ อัตราส่วนต่อพื้นที่จะอ่านเหมือนมาตรวัดตลาดซึ่งไม่ใช่
- สีมาจาก LDS 0.9.7 `count` (scaleVersion `4ff5c1fb…0980`) LUT 41 ค่าเดียวกันทั้งสองธีม ตรวจด้วย `scripts/check-lds-parity.mjs` กับไฟล์ LDS ต้นฉบับ (`handoff/VERIFICATION.md`)
- **ใช้ครบ 41 ระดับ (กติกาประจำตามคำขอของเจ้าของ, วิธีเดียวกับ CityMETER · Shopping centers, `js/scales.js#buildRamp`) ตั้งแต่รุ่น 0.2.0:** เรียงค่าที่วัดได้และมากกว่าศูนย์ของพื้นที่ที่กำลังอ่าน (เขต/อำเภอของจังหวัดที่เลือก หรือทุกเขต/อำเภอเมื่ออ่านทั้งประเทศ · กรอบจังหวัด · ช่องของเมทริกซ์) ค่าแต่ละค่าได้สีของ LUT ตามตำแหน่งกลางของลำดับ ปรับให้ค่าต่ำสุดอยู่ระดับ 0 และค่าสูงสุดอยู่ระดับ 40 (มีค่าเดียวอยู่ระดับ 40) ค่าเท่ากันได้สีเดียวกัน ไม่มีสีระหว่างระดับ ไม่มีช่วงเปิด แผนที่ คำอธิบาย ป้าย และกราฟจำนวนสาขาอ่าน ramp เดียวกัน คำอธิบายแผนที่วาดครบ 41 ระดับพร้อมตัวเลขอ้างอิง ณ ระดับของค่านั้น (รุ่น 0.1.0 ใช้ 5 ระดับเรขาคณิต 1–2–5 ซึ่งยกเลิกแล้ว)
- เหตุผลของการเรียงลำดับ: ค่าเป็นจำนวนเต็มเล็ก หางยาว (เขตส่วนใหญ่มี 1–4 สาขา มีไม่กี่เขตที่ 15–21) การเรียงลำดับทำให้ทุกระดับของสเกลถูกใช้ ข้อจำกัด: ระยะห่างของสีบอกลำดับ ไม่ใช่ผลต่างของจำนวน (16 กับ 21 ใกล้กัน 1 กับ 2 ห่างกัน) ตัวเลขบนป้ายและในกราฟจึงเป็นตัวอ่านหลัก
- ตัวเลขที่พิมพ์บนสีระดับ 27–29 (ไม่มีหมึกสีใดถึง 4.5:1) อยู่บนแผ่นรองสีกลาง สีข้อมูลไม่เปลี่ยน
- ศูนย์คือ **measured_zero** ไม่ใช่ระดับในสเกล (ดู §8)

### 6.1 รูปแบบ (format)

กลุ่มรูปแบบ 9 กลุ่มจัดจาก `segment` ของชีต (19 ค่า) ผูกกับสี series ของ LDS ด้วย id ที่คงที่ พร้อมรูปทรงประจำ series (DATAVIZ-05) ไม่ใช้ดาว (series 6) เพราะจะอ่านเป็นคะแนน

| กลุ่ม | segment ของชีต | series · รูปทรง | สาขาที่เปิดตามแหล่ง |
|---|---|---|---:|
| ยิม/ฟิตเนสคลับ | `gym_club` · `gym_chain` · `gym_independent` | 2 · square | 172 |
| ฟิตเนส EMS | `gym_chain_ems` | 3 · triangle | 24 |
| เทรนนิ่ง/PT | `strength_functional_pt` | 9 · dash | 36 |
| พิลาทิส/บาร์เร่ | `pilates_barre_lagree` · `pilates_reformer` · `pilates_hot_mat` · `pilates_multiclass` | 1 · circle | 31 |
| คลาสบูทีค/เต้น | `boutique_multiclass` · `dance_fitness` | 4 · diamond | 22 |
| โยคะ/แอเรียล | `yoga` · `yoga_aerial_pole` | 7 · hexagon | 10 |
| มวย/ต่อสู้ | `combat_fitness` | 5 · cross | 29 |
| ปีนผา/มูฟเมนต์ | `climbing_bouldering` · `parkour_movement` | 10 · plus | 23 |
| บริการเฉพาะ | `kids_activity` · `fitness_retreat_multisport` · `self_practice_rental` | 8 · ring | 5 |

**สตูดิโอ** (ใช้ในข้อค้นพบแรก) = เทรนนิ่ง/PT · พิลาทิส · คลาสบูทีค · โยคะ · มวย · ปีนผา **ยิม** = ยิม/ฟิตเนสคลับ + EMS · บริการเฉพาะไม่นับในทั้งสองฝั่ง (`js/model.js#FAMILY`)

## 7. แบรนด์ บริษัท และศูนย์การค้า

- **แบรนด์** 138 จาก `01_BRANDS` ผูกกับสาขาด้วย brand id ของชีต ไม่ใช้ชื่อ ความครอบคลุมรายชื่อสาขาของแต่ละแบรนด์ (`brands[].coverage`, จาก `branch_coverage`) แสดงเป็นภาษาไทยในบัตรแบรนด์: 60 แบรนด์ครบตามแหล่งทางการ · 75 บางส่วน · 3 กรณีเฉพาะ (สาขาเดียว ปิดแล้ว ฯลฯ) · ยิมหรือสตูดิโออิสระ 314 แห่งไม่มีแบรนด์ (`cols.brand` = -1) แสดงด้วยชื่อของตัวเอง และไม่นับเป็นแบรนด์
- **บริษัท** 44 จาก `11_COMPANIES` และ **ความสัมพันธ์** 48 จาก `12_RELATIONSHIPS` ผูกด้วย id เท่านั้น — 45 ความสัมพันธ์บริษัท→แบรนด์ (บทบาท เช่น ผู้ดำเนินงานในไทย เจ้าของแบรนด์ ผู้ถือสิทธิ์ แพลตฟอร์มแฟรนไชส์) และ 3 ความสัมพันธ์บริษัท→บริษัท (ผู้ลงทุน) พร้อมลิงก์หลักฐานต่อความสัมพันธ์ 36 แบรนด์มีความสัมพันธ์ที่บันทึก
- ชื่อบริษัทเป็น **ชื่อตามที่แหล่งระบุ ยังไม่ได้ตรวจกับทะเบียนนิติบุคคล** (`companies[].verification = source_named_not_registry_certified` ทุกแถว) และ **การไม่พบบันทึกไม่ได้แปลว่าแบรนด์อิสระ** (กติกาของชีต) — หน้าจอพูดตามนี้
- “บริษัทเดียวกัน” ในบัตรแบรนด์ = แบรนด์อื่นในชุดข้อมูลที่บันทึกกับ company id เดียวกัน (เช่น Fitness First กับ Celebrity Fitness — Evolution Wellness) ไม่ใช้รายชื่อ sister brand ในแท็บ `15_SISTER_BRANDS` เพราะส่วนใหญ่ยังไม่พบหลักฐานว่ามีในไทย
- **ศูนย์การค้า** 145 แห่งจากทะเบียน Shopping Center ของ CityMETER (7 จาก `07_SHOPPING_CENTERS` · 138 จากทะเบียน; id = uuid ของ CityMETER หรือรหัสทะเบียนเมื่อยังไม่มี uuid, `scId` = รหัสทะเบียน) ผูกกับ 179 แถวด้วย venue id ของชีต ไม่อนุมานจากชื่อหรือระยะ · 131 แห่งมีจุดอ้างอิง 14 แห่งทะเบียนยังไม่มีจุด (แถวของศูนย์เหล่านี้คงพื้นที่จากที่อยู่ หน้าศูนย์ใช้เขตที่แถวที่ผูกทั้งหมดตรงกัน)
- **จุดตกในอาคาร** (display-time, `js/building-join.js#joinBuildings`): จุดของแถวและตำแหน่งอ้างอิงของศูนย์การค้า × รูปอาคาร OpenStreetMap ที่แผนที่วาดในพื้นที่โฟกัส พูดว่า “จุดตกในอาคาร” เท่านั้น ไม่เปลี่ยนจำนวนใด และไม่ใช่การยืนยันว่าสาขาตั้งอยู่ในอาคาร ชั้น หรือห้อง · “อาคารเดียว” = ชิ้นของอาคารเดียวกันที่ถูกตัดที่ขอบ tile z14 (OSM id เดียวกัน และจุดตัดที่ขอบตรงกันภายใน 2 ม. — id อย่างเดียวไม่พอ เพราะ OpenFreeMap รวมอาคารสูงเท่ากันเป็น feature เดียว) · building:part ที่อยู่ในเส้นรอบอาคารที่ OpenMapTiles ซ่อนใน 3D (`hide_3d`) · ชิ้นที่วาดแยกแต่มีจุดเดียวกันอยู่ข้างใน (โพเดียมกับทาวเวอร์)
- **การผูกสาขากับศูนย์การค้า (สัญญา):** ใช้ `common_retail_venue_ids` (รหัสทะเบียน) และ `citymeter_shopping_center_id` (uuid) ของ `02_STORES` ที่มีสถานะ `accepted_identity_and_located_in` เท่านั้น สถานะที่ยังพักไว้ (`candidate_parent_component_review` · `candidate_registry_duplicate_review` · `candidate_name_or_numbering_review`) ไม่วาดเป็นการผูก · ศูนย์ที่มีจุดอ้างอิงใช้จุดนั้นแทนแถว (บทบาท `host_registry_reference_point` ไม่ใช่หน้าร้าน) ศูนย์ที่ไม่มีจุด แถวคงที่อยู่หรือจังหวัดของตัวเอง · ณ export นี้: ผูกแล้ว 179 แถว (มีจุด 163 · ศูนย์ไม่มีจุด 16) · พักไว้ 22 · ไม่ผูก 599 (`meta.venueLinks`)
- **การผูกรอบ 0.3.0 (ตามคำขอของเจ้าของ 29 ต.ค. 2569):** จับคู่แถวของ `02_STORES` กับศูนย์ในทะเบียนจากหลักฐาน — แหล่งทางการของสาขาระบุชื่อศูนย์ และเลขที่อยู่ตรงกับทะเบียน หรือชื่อนั้นมีรายการเดียวในทะเบียน (บางแถวตรวจเขตซ้ำ) วิธีบันทึกใน `host_join_method` (ลงท้าย `__review_20261029`) — ไม่ใช้ชื่อร้านหรือระยะ ผล: ผูกเพิ่ม 139 แถว (123 มี uuid ของ CityMETER · 125 มีจุดอ้างอิง) และพักไว้เพิ่ม 18 แถว รวม 908 เซลล์ใน 157 แถว พร้อมลิงก์หลักฐาน (หน้าทางการของสาขา + หน้าศูนย์ในทะเบียนตามรหัส) เขียนลงชีตวิจัยไฟล์เดิมเมื่อ 30 ต.ค. 2569 และอ่านกลับผ่าน export ทั้งไฟล์: ตรงแผนทุกเซลล์ ไม่มีเซลล์อื่นเปลี่ยน · เขตของแถวที่เคยระบุจากที่อยู่ไม่เปลี่ยนเลย
- **ตำแหน่งที่เจ้าของยืนยัน (0.3.1, Owner-stated):** เจ้าของข้อมูลให้ตำแหน่งบน Google Maps ของ Physique 57 Erawan (30 ต.ค. 2569 06:23) — 13.74408, 100.54077 ห่างจุดของ Erawan Bangkok (`SC-001278`) ในทะเบียน 56 ม. แต่ห่างจุดที่หน้าค้นหาสาขาทางการเผยแพร่ 739 ม. (จุดนั้นห่างจุดของศูนย์ 689 ม.) · บันทึกในชีตวิจัยไฟล์เดิมเป็นการตรวจแผนที่ของเจ้าของ: `02_STORES.map_audit_status` = `owner_confirmed_located_in_host_20261030` และต่อท้าย `notes` ของแถวนั้น (2 เซลล์ อ่านกลับผ่าน export ทั้งไฟล์: ตรงแผน ไม่มีเซลล์อื่นเปลี่ยน) · กติกาการสร้างข้อมูล: แถวที่มีค่านี้และผูกศูนย์ที่มีจุดแล้ว วาดที่จุดของศูนย์ (`host_registry_reference_point`) จุดของแหล่งยังอยู่ในชีตและยังนับใน `points.source` (28 ตาม README ของชีต) แต่ไม่วาด (`meta.ownerConfirmedHost`, `points.ownerConfirmedHost` = 1) · ค่าอื่นนอกจาก `not_field_audited` และรูปแบบนี้ทำให้การสร้างข้อมูลหยุด · แผงสาขาบอกในรายละเอียดแหล่งว่า “เจ้าของข้อมูลยืนยัน 30 ต.ค. 2569 ว่าสาขาอยู่ใน Erawan Bangkok · จุดที่หน้าทางการเผยแพร่ห่าง 689 ม. จึงไม่ใช้”
- **ลิงก์ข้ามไปทะเบียนศูนย์การค้า (0.3.1):** แผงศูนย์การค้าลิงก์ไปศูนย์เดียวกันใน CityMETER ศูนย์การค้า (`https://montri-th.github.io/shoppingcenter/?venue=<รหัสทะเบียน>`) และ `?venue=` ของเว็บนี้รับทั้ง uuid และรหัสทะเบียน — การเชื่อมเป็นรหัสเดียวกัน ไม่ใช่ชื่อ
- **รายการเดียวต่ออาคาร (ตามคำขอของเจ้าของ 29 ต.ค. 2569):** ชีต Fitness มีสาขาชุดเดียว (`02_STORES`; README ของชีตระบุว่า 03/08/09 เป็นมุมมองของข้อมูลเดิม ห้ามบวกเป็นสาขาเพิ่ม) จึงตีความว่า สาขาที่ชีตผูกกับศูนย์การค้า (venue id) และสาขาที่จุดตกในอาคารที่ตำแหน่งของศูนย์การค้านั้นตก แสดงในรายการเดียว ไม่นับซ้ำ ทั้งในหน้าศูนย์การค้า หน้าอาคาร ตาราง และหมุด · ในข้อมูลรุ่นนี้มีสาขาที่ไม่ได้ผูกแต่จุดของตัวเองอยู่ห่างจุดของศูนย์การค้า 22 ม. (Gateway Ekamai) ถ้าจุดตกในอาคารเดียวกันบนแผนที่ หน้าศูนย์นั้นจะรวมไว้ในรายการเดียว (เชื่อมตอนแสดงผล ไม่ใช่การผูกในชีต)

## 7.1 โลโก้

- **บทบาท:** ระบุแบรนด์หรือศูนย์การค้าข้างชื่อเท่านั้น ชื่อยังเป็นตัวระบุหลักเสมอ (ตามคำขอของเจ้าของ 29 ต.ค. 2569) เครื่องหมายเป็นของเจ้าของแต่ละราย การแสดงไม่ใช่การรับรองหรือใบอนุญาตเครื่องหมายการค้า
- **ทะเบียนโลโก้แบรนด์** (`scripts/build-logos.py` → `data/brand-logos.json`): หนึ่งไฟล์ต่อแบรนด์จาก `16_BRAND_LOGOS` (126 จาก 138 แบรนด์ · 12 แบรนด์ที่เพิ่มในรอบ 1 ม.ค. 2570 ยังไม่มีโลโก้ จึงแสดงชื่อ · ทางการ 124 · รอง 2 · บทบาท `brand_primary` 122 · `shared_chain_banner` 4 คือโลโก้ร่วมของเครือที่แบรนด์ใช้) ไฟล์ทุกไฟล์ตรง SHA-256 ในแท็บ
- **วิธีแสดง:** ใช้ไบต์ต้นฉบับเมื่อขนาดพอดีจอ (SVG หรือภาพ ≤ 512 px และ ≤ 64 KB) — 62 ไฟล์ · ที่เหลือย่อขนาดแบบคงสัดส่วนเป็น 384 px (WebP) และ/หรือตัดขอบใสที่กว้างเกิน (เหลือขอบ 6%) หรือเติม namespace ให้ SVG — บันทึกวิธีและ SHA-256 ของต้นฉบับกับไฟล์ที่ได้ทุกไฟล์ (`logos[].transformations`, `logos[].original`) ไม่เปลี่ยนสี ไม่ครอปตัวอักษร ไม่วาดใหม่ ไม่ขยาย
- **พื้นหลัง:** ตามพื้นที่คลังโลโก้แนะนำ (สว่าง `#FFFFFF` · มืด `#182327` · กลาง `#7B877D`) เหมือนกันทั้งธีมสว่างและมืด · 3 แบรนด์ (The Cult Fitness Society, Red Rock Canyon Climbing Gym, Fitness7) คลังระบุพื้นสว่างแต่ส่วนสีขาวของโลโก้หายบนพื้นสว่าง จึงแสดงบนพื้นมืดและบันทึกเหตุผลไว้ใน `surfaceNote` (รายงานทีมวิจัยให้แก้คลัง)
- **โลโก้ศูนย์การค้า:** 56 ไฟล์ของศูนย์ที่ผูกในชุดนี้จาก snapshot ของทะเบียน ตรวจ SHA-256 ตอนคัดลอก · ใช้ไบต์เดิมเมื่อขนาดพอดีจอ 36 ไฟล์ · 20 ไฟล์ย่อขนาดแบบคงสัดส่วนตามกติกาเดียวกับโลโก้แบรนด์ (บันทึก SHA-256 ของต้นฉบับ `logos[].original`)
- **โลโก้ศูนย์จากเดโมอื่น (รุ่น 0.6.0, 24 พ.ย. 2569):** ตามคำขอของเจ้าของ 24 พ.ย. 2569 (ที่ CityMETER · Shopping Center, D65) · ชุดกลาง `scripts/logo-kit/` (citymeter-logos 1.1.0, `VenuePool`) ให้ศูนย์ที่ทะเบียนข้างบนยังไม่มีโลโก้ใช้โลโก้ที่เดโมอื่นผูกกับรหัสสถานที่เดียวกัน (`scId`) เท่านั้น งานศิลป์เดียว บทบาทเดียว ไม่ใช้ชื่อหรือระยะ · `python3 -I scripts/attach-family-venue-logos.py --family <โฟลเดอร์ checkout> --checked-on 2026-11-24` → `data/venue-logo-links.json` และ `assets/venue-logos-family/` (ไบต์ตามเดโมต้นทาง) · ผล: 14 จาก 128 ศูนย์ (ทั้งหมดจาก CityMETER · Camera Shops เช่น ซีคอนสแควร์ ศรีนครินทร์ ฟิวเจอร์พาร์ค และ สเปลล์ เซ็นทรัล ศรีราชา โรบินสัน ไลฟ์สไตล์) 8 ไฟล์ · ศูนย์ที่มีโลโก้ 57 → 71 · ทะเบียนเดิมและ `data/fitness.json` ไม่เปลี่ยน · ไฟล์ลิงก์เป็นไฟล์เสริม (`PARTIAL`) · ต้องรันใหม่เมื่อสองไฟล์นั้นเปลี่ยน (`tests/venue-logo-links.test.js`)
- ไม่เผยแพร่ลิงก์ Drive หรือบันทึกของคลังโลโก้ เผยแพร่เฉพาะหน้าแหล่งสาธารณะ https ของโลโก้ (`sourcePage`, `assetURL`)

## 8. สถานะค่า (EVID-05) และการแสดงผล

| สถานะ | ความหมายในชุดนี้ | การแสดงผล |
|---|---|---|
| measured | ≥ 1 แถวตามตัวกรอง | สีของ `count` ตามลำดับค่า (ระดับ 0–40) |
| measured_zero | ไม่มีแบรนด์ใดในชุดข้อมูลที่หน้าทางการระบุสาขาในพื้นที่นั้น ณ วันตรวจ (ตามตัวกรอง) — 0 ของชุดข้อมูลนี้ ไม่ใช่การสำรวจทุกฟิตเนส | สีระดับ 0 + เส้นขอบ zero (`--data-zero-outline`) ในแผงบอกว่าตัวกรองเดียวกันพบที่ใด |
| no_data | ไม่ใช้ (ทุกเขต/อำเภออยู่ในขอบเขตการค้นของชุดข้อมูล) — การแสดงผลแบบลายเส้นยังคงไว้ตามสัญญา | ลายเส้นทแยง |
| out_of_scope | ไม่เกิดในชุดนี้ | ไม่วาด |

แถวที่ไม่มีเขต/อำเภอหรือไม่มีจังหวัด **ไม่ถูกแสดงเป็นศูนย์ในพื้นที่ใด** — บอกเป็นจำนวนแยกในแผงและกราฟ

## 8.1 คนอายุ 15–59 ปีของพื้นที่ (0.7.0 · แผนชุดเวลา TS-28)

- **นับอะไร:** คนอายุ 15–59 ปีที่มีอายุในทะเบียนราษฎร รายเดือน — ไม่ใช่สมาชิก ผู้มาใช้บริการ หรือลูกค้าของฟิตเนส ไฟล์เป็นชุดประชากรกลางของ CityMETER · Administrative Area (`data/trend/population-pack/` ใน montri-th/administrativearea สร้างจากตัวเลขทะเบียนราษฎรของ CityMETER production ดูวิธีใน `DATA_METHOD.md` §16 ของ repo นั้น) หนึ่งไฟล์ต่อจังหวัด มีประเทศ จังหวัด และเขต/อำเภอของจังหวัด (`TH.age-15-59.json` มีเฉพาะประเทศ) ม.ค. 2556 ถึงเดือนล่าสุด
- **อ่านอย่างไร:** เดโมนี้อ่านไฟล์ผ่าน URL ที่สัมพันธ์กับหน้า (`../administrativearea/data/trend/population-pack/<รหัสจังหวัด>.json` ไฟล์เดียวต่อจังหวัดที่มีห้าชุด เดโมนี้ใช้ชุด `population-age-15-59` · ตั้งแต่ชุดกลาง 0.7.4 ก่อนหน้านั้นเป็นไฟล์ `<รหัสจังหวัด>.age-15-59.json`) บน CityMETER Pages และ GitHub Pages ไม่ดึง production และไม่คัดลอกไฟล์เข้า `data/`
- **บนจอ:** ภาพรวม (ประเทศ หรือจังหวัดตามตัวกรอง) และเขต/อำเภอ จบด้วย “บริบทพื้นที่: คนอายุ 15–59 ปี” — คำถาม ประโยคสรุป (เฉลี่ย 12 เดือนล่าสุดเทียบ 12 เดือนก่อน) กราฟเทียบพื้นที่ที่ใหญ่กว่า (เขต/อำเภอ → จังหวัด → ประเทศ) ป้ายทิศทาง ตาราง และชิปช่วงเวลาของชุดกลาง · ตัวกรองแบรนด์ รูปแบบ และสถานะไม่เปลี่ยนตัวเลขนี้ เพราะไฟล์นับคน ไม่ได้นับสาขา · แหล่งต่อท้ายส่วน “แหล่ง” ของบรรทัดที่มาบรรทัดเดียวของมุมมอง
- **ค่าที่หายไม่ใช่ 0:** เดือนที่แหล่งไม่มีจังหวัดนั้นเป็น `no_data` เดือนที่นับไม่ครบเป็น `suppressed` · พื้นที่ที่ไม่มีเดือนที่วัดได้ไม่แสดงส่วนนี้ · ไฟล์โหลดไม่สำเร็จบอกครั้งเดียว (`PARTIAL.trend`) แล้วมุมมองแสดงต่อโดยไม่มีส่วนนี้
- **ไม่ทำ:** ไม่เรียกตัวเลขนี้ว่าลูกค้า ตลาด หรือกลุ่มเป้าหมายของสาขา · ไม่หารสาขาด้วยคน (ไม่มีอัตราต่อคน) · ไม่บวกคนของเขต/อำเภอเป็นตัวเลขใหม่

## 8.2. How the area has changed (0.7.3, 2026-12-17)

The country and province overviews and district panel read CityMETER Administrative Area's shared trend files at
`../administrativearea/data/trend/`. The files are fetched on demand from the same site. Each chart has its own unit,
range choices, table, and source and retrieval date.

- **Registered population:** monthly figures from `population-pack/<province>.json` (`TH.json` for Thailand) for
  the geography being viewed. In a district panel the population chart uses the district's own figures. The
  existing age 15–59 chart (§8.1) shares the pack request and keeps its own measure and range controls.
- **Annual context:** births and deaths, registered moves, people employed, and electricity sold to homes and
  businesses. The district panel uses its province's series for these measures and labels it
  “ข้อมูลระดับจังหวัด · <ชื่อ>”. These provincial figures describe the area, not a fitness branch's memberships, visits or sales.
- **Definitions:** moves count notifications recorded in house registers. A move can be between provinces, so the country
  view has no moves chart. Employment is a Labour Force Survey estimate averaged over four quarters where all four are available.
- Missing values do not count as zero. A view with no data for the selected area offers no chart for that area.

## 9. ข้อมูลที่ไม่คัดลอก

ไม่คัดลอกที่อยู่ ชั้น/ห้อง เบอร์โทร ลิงก์แผนที่ สตริงพิกัดดิบ บันทึกของนักวิจัย (`notes`, `company_research_note`, `coverage_note`) id แหล่งภายใน ข้อความ README ของชีต รายชื่อ sister brand และลิงก์ชีตหรือ registry ภายใน (`meta.excludedFields`) ลิงก์ที่เผยแพร่เป็นหน้าสาธารณะ https เท่านั้น สคริปต์ตัดลิงก์ Google Docs/Drive/Maps ทิ้งก่อนเขียนไฟล์ (`scripts/build-data.py#public_url`) ที่อยู่ใช้อ่านพื้นที่ตอนสร้างข้อมูลเท่านั้น สิ่งที่เผยแพร่คือคำบริหารที่จับคู่ได้ (`cols.words`) ไม่ใช่ที่อยู่

## 10. การสร้างไฟล์ข้อมูล

```bash
# ขอบเขต: คำตอบ base info ของบริการ CityMETER ที่เก็บไว้ + ใบรับ .meta.json และ checkout ของ montri-th/pharmacy
python3 -I scripts/build-boundaries.py --api <api-dir> --pharmacy <pharmacy-checkout> --ogd <opengisdata-dir> --out .
# จุดใกล้ขอบเขต (≤ 150 ม.): ดึง SUBDISTRICT geometry ความละเอียดเต็มพร้อมใบรับ
CITYMETER_SERVICE=<ที่อยู่ของบริการ> python3 -I scripts/fetch-edge-geometry.py --export <sheet-export> --api <api-dir> --pharmacy <pharmacy-checkout> --frames data/frames --index data/area-index.json --out <geometry-dir>
# สาขา แบรนด์ บริษัท (อินพุตภายใน: export ของชีตวิจัย .xlsx หรือโฟลเดอร์ CSV — ไม่อยู่ใน repository)
# --registry: checkout ของ montri-th/shoppingcenter ที่ commit ที่บันทึก (ศูนย์ที่ 07_SHOPPING_CENTERS ไม่มี + โลโก้ศูนย์)
python3 -I scripts/build-data.py --export <sheet-export> --api <api-dir> --ogd <opengisdata-dir> --geom <geometry-dir> --index data/area-index.json --frames data/frames --out . \
  --registry <shoppingcenter-checkout> --registry-commit <sha>
# โลโก้แบรนด์ (อินพุตภายใน: คลังโลโก้ + แท็บ 16_BRAND_LOGOS และ 01_BRANDS เป็น CSV)
python3 -I scripts/build-logos.py --library <logo-library-dir> --sheet <16_BRAND_LOGOS.csv> --brands <01_BRANDS.csv> --out .
# ใบรับของทุก response ที่ใช้ (เรียกพื้นที่ด้วยรหัสทางการ: scripts/service_receipts.py)
python3 -I scripts/build-receipts.py --api <api-dir> --geom <geometry-dir> --out .
```

สคริปต์หยุดเมื่อ: ตัวเลขหัวตารางไม่ตรงกับ README ของชีต · จำนวนแถวต่อแบรนด์ไม่ตรงกับ `14_NETWORK_COVERAGE` · จุดใกล้ขอบเขตไม่มี geometry ที่มีใบรับ · เขตของศูนย์การค้าไม่ตรงกับทะเบียน · แถวที่ผูกแล้วชี้ศูนย์ที่ไม่มีทั้งใน `07_SHOPPING_CENTERS` และ snapshot ของทะเบียน · uuid ในชีตไม่ตรงกับทะเบียน · ไฟล์โลโก้ไม่ตรง SHA-256 หรือแบรนด์ใดไม่มีแถวโลโก้

## 11. ข้อจำกัดที่ทราบ

- **ไม่ใช่สำมะโน:** 138 แบรนด์ที่คัดไว้ กับยิมหรือสตูดิโออิสระ 314 แห่งที่มีแหล่งระบุ · ยิมในคอนโดและโรงแรม แบรนด์นอกรายชื่อ และยิมอิสระที่ยังไม่มีใครลงในแผนที่ ไม่อยู่ในชุดข้อมูล · จังหวัดที่คนช่วยกันลงแผนที่มาก (ภูเก็ต เชียงใหม่ สุราษฎร์ธานี) จึงมียิมอิสระมากกว่าจังหวัดอื่นส่วนหนึ่งเพราะแผนที่ละเอียดกว่า (Inference)
- **ระบุพื้นที่ได้ไม่ครบ:** 76 จาก 627 สาขาไม่มีเขต/อำเภอ (46 ระบุได้แค่จังหวัด · 29 ไม่ระบุจังหวัด · 1 ขัดกัน) — เช่น Fitness First ระบุเขตได้ 26 จาก 32 สาขา ข้อค้นพบแรกจึงบอกตัวหารเป็น “สาขาที่ระบุเขตได้” และบอกจำนวนที่เหลือ
- **จุดยังไม่ครบทุกสาขา:** 517 จาก 800 แถวมีจุด 160 แถวเป็นจุดอ้างอิงของศูนย์การค้าและ 11 แถวเป็นจุดของอาคาร (ไม่ใช่หน้าร้าน) หมุดบนแผนที่จึงไม่ใช่ภาพการกระจายตัวทั้งหมด สีของเขต/อำเภอคือภาพที่ถูกต้อง
- **สถานะ = การแสดงบนหน้าทางการ ณ วันตรวจ** ไม่ใช่การเปิดจริงรายวัน ไม่ใช่จำนวนสมาชิก ขนาด ราคา หรือผู้ใช้บริการ
- **บริษัท:** ชื่อตามแหล่ง ยังไม่ได้ตรวจกับทะเบียนนิติบุคคล ช่องว่างไม่ใช่หลักฐานความเป็นอิสระ
- **ศูนย์การค้า:** ผูก 179 แถว · 22 แถวพักไว้จนทะเบียนแก้รายการซ้ำหรือกำกวม · 14 ศูนย์ที่ผูกแล้วทะเบียนยังไม่มีจุด และ 32 ศูนย์ใช้รหัสทะเบียนแทน uuid ของ CityMETER (รายงานทีมทะเบียน) · ทะเบียนระบุรหัสเขตไม่ตรงจุดของตัวเอง 2 แห่ง (ใช้จุดเป็นตัวตัดสิน)
- **โลโก้:** ใช้ระบุแบรนด์ ไม่ใช่หลักฐานสถานะหรือความเป็นเจ้าของ 4 แบรนด์ใช้โลโก้ร่วมของเครือ ไม่ใช่โลโก้เฉพาะแบรนด์ย่อย · ลิขสิทธิ์และเครื่องหมายการค้าเป็นของเจ้าของแต่ละราย
- **ปุ่ม Google (AI Mode · Maps · Street View):** เปิดนอกเดโม คำตอบเป็นของ Google อาจไม่ตรงกับหน้าทางการ ไม่ถูกนำกลับมาเป็นข้อมูล Street View ใกล้ศูนย์การค้าใช้จุดอ้างอิงของทะเบียน ไม่ใช่ทางเข้าร้าน
- **สิทธิ์การใช้ข้อมูล** ของแต่ละแหล่งยังต้องตรวจก่อนใช้เชิงพาณิชย์ (backlog N02 ใน `handoff/IMPLEMENTATION_PLAN.md`)

## 12. อาคารทั้งไซต์ของศูนย์

- **สิ่งที่แสดง:** เมื่อเปิดร้านหรือสถานที่ในศูนย์ที่มีไซต์ตรวจแล้ว แผนที่วาดอาคารทุกหลังของไซต์นั้นเป็น 3 มิติในสีเดียวกัน ไม่ใช่เฉพาะหลังที่จุดของร้านตั้งอยู่
- **แหล่ง:** จุดภายในอาคารละหนึ่งจุดจาก CityMETER · Shopping Center (`data/venue-sites.json` · 394 ไซต์ 5,764 จุด · ชีตวิจัยส่งออก 16 ธ.ค. 2569) จับกับอาคาร OpenStreetMap ของแผนที่ฐาน และอาคารของ CityMETER เฉพาะที่ OpenStreetMap ไม่มี
- **กติกา:** สาขาที่ผูกกับศูนย์ในทะเบียนใช้รหัสศูนย์นั้น สาขาอื่นใช้อาคารที่จุดของสาขาตั้งอยู่: ถ้าอาคารนั้นมีจุดไซต์ที่ตรวจแล้ว สาขาอยู่ในไซต์นั้น · ไม่จับคู่ด้วยชื่อหรือด้วยอาคารที่ใกล้ที่สุด · อาคารที่จุดของสถานที่อื่นตั้งอยู่ไม่ถูกนับเป็นของไซต์
- **ขอบเขต:** ศูนย์ที่ยังไม่มีไซต์ตรวจแล้วแสดงเฉพาะอาคารที่จุดของศูนย์หรือของร้านตั้งอยู่ · ความสูงเป็นค่าของแผนที่ฐานหรือแบบจำลอง ใช้ดูภาพ ไม่ใช่ค่าที่วัด · ตำแหน่งยูนิตของร้านในศูนย์ไม่ได้วาด · ถ้าไฟล์ไซต์โหลดไม่ได้ หน้านี้ยังทำงานและแสดงอาคารเท่าที่มีเหมือนเดิม
- **โค้ด:** `js/shell/venue-campus.js` (ชุดกลาง citymeter-shell 0.7.8 ไบต์เดียวกันทุกเดโม)

## 13. ข้อมูลติดต่อและที่อยู่ของบริการข้อมูล

- **ไม่มีข้อมูลติดต่อในไฟล์ที่เผยแพร่:** ไม่มีเบอร์โทรศัพท์ อีเมล บัญชี LINE หรือบัญชีผู้ใช้ ทั้งในข้อความและในตัวลิงก์ (`scripts/contact_rule.py` ถอดรหัสลิงก์แบบที่แถบที่อยู่แสดงก่อนตรวจ) ลิงก์ที่มีข้อมูลเหล่านี้ไม่เผยแพร่ แต่แถว สถานะ และวันที่ตรวจยังอยู่ครบ หน้าเว็บแสดงชื่อเว็บไซต์ของแหล่งกับเหตุผล (`urlSite`, `urlWithheld`; ในตารางลิงก์ `urls` รายการนั้นเป็น `{site, withheld}` ที่ตำแหน่งเดิม)
- **รุ่น 0.7.9:** ไม่แสดงลิงก์หลักฐานของ 8 สาขา หน้าของ 7 แบรนด์ และหลักฐานบริษัท 1 รายการ (หน้า LINE) กับลิงก์ที่มาของโลโก้แบรนด์ 9 และโลโก้สถานที่ 3 โลโก้ยังแสดงตามเดิม
- **ที่อยู่ของบริการข้อมูลและรหัสพื้นที่ภายในไม่อยู่ในไฟล์:** ใบรับ 122 ใบเรียกพื้นที่ด้วยรหัสทางการ (`base-BKK`, `SUBDISTRICT-100401`) กรอบจังหวัดไม่มีรหัสภายใน แหล่งบอกเป็นคำ (“CityMETER production boundary record”) ค่า hash ของชุดใบรับจึงคำนวณใหม่ด้วยสูตรเดิม รหัสของศูนย์การค้า 111 แห่งยังเป็นรหัสของ CityMETER เพราะเป็นที่อยู่ของหน้าในเดโมนี้
- **วิธีทำ:** `scripts/publication_filter.py` เป็นขั้นสุดท้ายของการสร้างข้อมูล ตัวสร้างส่งผลผ่านขั้นนี้ก่อนเขียนไฟล์ สั่งกับไฟล์ที่สร้างแล้วได้ด้วย `python3 -I scripts/publication_filter.py` (`--check` ตรวจอย่างเดียว) รุ่นนี้ใช้ขั้นนี้กับไฟล์ของรุ่น 0.7.8 เพราะชีตวิจัยไม่ได้อยู่ใน repo จึงไม่มีสาขา จุด หรือจำนวนใดเปลี่ยน สคริปต์ที่เรียกบริการของ CityMETER อ่านที่อยู่จากตัวแปร `CITYMETER_SERVICE`
- **รายชื่อจังหวัดในแผง:** นับจากตัวกรองปัจจุบันทุกครั้ง (`js/app.js#update` สร้างแบบจำลองจังหวัดก่อนวาดแผง) ก่อนรุ่น 0.7.9 รายชื่อนี้ค้างตัวเลขของตัวกรองก่อนหน้า
- **ตรวจ:** `tests/publication-contact.test.js` อ่านทุกไฟล์ใน repo และไม่ผ่านเมื่อข้อมูลติดต่อหรือที่อยู่ของบริการกลับมา · `tests/source-links.test.js` เปิดหน้าที่ไม่แสดงลิงก์ · `tests/provinces.test.js` เปลี่ยนตัวกรองแล้วอ่านรายชื่อจังหวัด

## 14. อาคารของร้านที่ตั้งเดี่ยว

ร้านที่ไม่ได้อยู่ในศูนย์การค้าหรือสถานที่ที่หน้านี้รู้จัก หน้าเว็บหาอาคารให้ตอนเปิดร้าน (`js/lone-building.js`) และบอกในแผงทุกครั้งว่าหาอย่างไร ด้วยคำชุดเดียวกับเดโมอื่นของ CityMETER

- **อาคารที่หมุดตั้งอยู่:** จุดของร้านตกในขอบอาคารที่แผนที่วาด
- **อาคารที่ใกล้หมุดที่สุด:** จุดไม่ตกในอาคารใด จึงแสดงอาคารที่ใกล้ที่สุดในระยะไม่เกิน 25 เมตร ล้อมด้วยเส้นประบนพื้น พร้อมระยะจากจุดถึงผนัง และบอกว่ายังไม่ยืนยันว่าเป็นหลังนี้
- **ยังไม่พบอาคาร:** ไม่มีอาคารในระยะ 25 เมตร พูดคำนี้หลังจากอ่านอาคารรอบจุดแล้วเท่านั้น และหลังจากรู้แล้วว่าจุดไม่ได้อยู่ในศูนย์การค้าที่ตรวจขอบเขตไว้

อาคารที่ใกล้ที่สุดเป็นเพียงอาคารที่น่าจะใช่ ไม่นับเป็นร้านในอาคาร ไม่เปลี่ยนจำนวนร้านของอาคาร พื้นที่ หรือสถานที่ใด และไม่ใช่ที่อยู่ของร้าน

## Names, links, buildings and people round a point (release 0.7.17)

- **A name typed.** The list under the search box is made in the browser from the data of this page (`js/find.js`) and from the names of provinces, districts and subdistricts of CityMETER · Administrative Area (`data/market/names.json`). A name written another way, on the other keyboard layout or with a word one or two keys off is still found; a guess stands apart under its own heading. A press opens the view the name means, and nothing in the data changes.
- **The building of a pin.** While nothing is open, a close view colours the building each point stands in, else the nearest one within 25 m. Footprints are OpenStreetMap, or CityMETER Building V4 where the unit rules say so. It does not confirm that the place occupies that building. CityMETER’s buildings are waited for 2.5 seconds at most; until they come, or when the service does not answer, OpenStreetMap’s are drawn in their place.
- **Where this kind of business gathers.** The market section names the neighbourhoods of this kind, what they stand with and the places that look the same and have none, from `data/market/zones/fitness.json` of CityMETER · Administrative Area (its DATA_METHOD, section 28). They are drawn from the points of this page and are no administrative area. Standing near is an observation, not a cause.
- **All the places of one brand or one company.** A view about one of them shows every place it has here and says first how they stand by province. It counts what this page holds under the filters that are on; it is not the whole network of the brand.
- **People round a point.** About how many people live within a distance of a point comes from CityMETER · Resident: the registered people of November 2026, shared over the buildings that should be homes, in squares of about 180 m. It is an estimate, rounded to two figures. It says nothing about who passes by, who buys, or tenants and workers registered elsewhere.
- **Kept places.** A place kept with «เก็บ» stays in the reader's own browser; which place it is, is never sent.

## Counting the use of the page (release 0.7.18)

When the page is left, one line of numbers goes to citymeter.pages.dev itself: which page, its language, a small or a wide screen, opened from another page of the site, by a link or by itself, first time, again or often, the seconds it was on screen, and how many times something was opened, found by typing, shared, kept, compared or followed (`js/shell/tally.js` holds the whole list). There is no name of a place in it, no words typed, no address, no code for a reader or a device, and no cookie; nothing ties one line to another. The lines are kept for up to three months, and totals after that. A line under the answer says so and turns it off for that browser; a browser that asks not to be tracked is not counted, and neither is a copy of the page on another site.

## What stands round them, and what customers say (release 0.7.19)

- **What stands round them** (`why` in `data/market/zones/fitness.json` of CityMETER · Administrative Area; its DATA_METHOD, section 28): up to 900 places of this kind, each set against two businesses of another kind in the same district, like it inside or outside a shopping centre. Only what differs clearly is said, with the middle value of either side: people living near, students, markets, a main road and so on. It says what is there, not why they came.
- **What customers told those who asked** (`asked`): surveys, studies and interviews, each with its page, year, country and who was asked. An answer from another country says so. It is what those people said there and then, not the customers of every shop.
- **Registered people to December 2030** on the card of a neighbourhood are the middle of the projection. Until the release before this one the card gave the low end of its range, about 3 percentage points lower.

## How the published page receives the register (release 0.7.20)

- **The whole country first.** Every record with what a view of the country needs: its name, its area, its figures, and its point rounded to two decimals of a degree (about 1 km). Counts, lists, searches and shared links read this file alone.
- **The rest by province.** The exact point and what only the record's own panel says (its sources and links) come when a reader opens a record, a province or a district, or moves the map close enough for a kilometre to be seen (zoom 9). A record opens on its exact point; subdistricts are counted on exact points.
- **Nothing is dropped.** The file in this repository is whole. Where the site is put together it is divided and proved to make the same register again; a part of another release is never mixed in.

## The round of 1 January 2027: twelve more brands and independent gyms

- **What was added** (`scripts/add-branches.py`, `meta.rounds`). 416 rows: 102 branches of 12 brands whose own pages list them, and 314 gyms and studios of no brand. 282 of those stand on OpenStreetMap alone (read 24 November 2026, © OpenStreetMap contributors, ODbL 1.0); the other 32 have a page of their own or an entry in a government register.
- **When a gym only OpenStreetMap names is counted.** When somebody edited its record there since 1 January 2023: 158 places. The other 124 are held under «ต้องตรวจสถานะ». An edit says that a person looked at the record; it does not say that the gym is open today, and the card says so.
- **No brand means no brand.** An independent gym stands under its own name (`cols.brand` = -1). It is never counted as a brand: the tiles and lists say «แบรนด์» and «อิสระ» apart.
- **The centre a branch stands in.** A branch whose page names a centre of CityMETER · Shopping Center is tied to it by the register's id after the name and the place were read side by side, and stands at the centre's own reference point. Where the building is no centre of the register, the point is the building's (`external_host_reference_point`).
- **Doubles.** Places the register already held under another wording were left out after they were read one by one; a place that carries the name of a brand with several branches in the province, and does not say which, waits outside this file.
- **Read with care.** Volunteers map some provinces far more closely than others (Phuket, Chiang Mai, Samui). A district there can lead because its map is fuller. Compare districts inside one province, or filter to the brands, before drawing a conclusion.
