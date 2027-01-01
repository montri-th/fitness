# Verification record — Fitness 0.7.9 (2026-12-25)

**Release 0.7.22 (2027-01-01, cache tag `20270101-r5`):** citymeter-shell 0.16.0. The menu lists Condo for Sale, Condo for Rent and House for Sale, a link to a condominium or an estate of theirs opens it, and the list of what opens, grows or closes near a place names the place itself “here”. Otherwise this page looks and works as before. This demo's own tests pass.

**Release 0.7.21 (2027-01-01, cache tag `20270101-r4`):** The round of January adds 416 gyms and studios that somebody edited in OpenStreetMap since January 2023: 384 → 800 records. 314 are independent and counted apart from the 138 brands. That a place only the map shows is open has not been checked in the field. citymeter-shell 0.15.0. A map that cannot start says why in plain words, a part of the page whose files a site does not hold leaves itself out, the market section says where a register does not reach, and a new block in it lists what opens, grows or closes near the place, each row with its year and the page it was read from. This demo's own tests pass.

**Release 0.7.20 (2027-01-01, cache tag `20270101-r1`):** citymeter-shell 0.14.0. Where the page is published its register arrives in parts: the whole country at once, with every point to about a kilometre, and the exact point and the sources of a place when a reader looks at its province. A place opens on its exact point as before, and every count, name and link is the same. The line under the answer that says use is counted also names the page of terms of use of the data. This demo's own tests pass.

**Release 0.7.19 (2026-12-31, cache tag `20261231-r7`):** citymeter-shell 0.13.0. The section of the neighbourhoods says what stands round the places of this kind more than round other businesses of the same district, and what customers told those who asked them. The registered people to December 2030 on a neighbourhood are the middle of the projection, no longer the low end of its range. An open neighbourhood stands clear of the legend, and its card on a phone keeps the count and the buttons. This demo's own tests pass.

**Release 0.7.18 (2026-12-31, cache tag `20261231-r5`):** citymeter-shell 0.12.0: how much the page is used is counted in totals, without knowing who; a line under the answer says what is counted and turns it off. No data file changes. This demo's own tests pass.

**Release 0.7.17 (2026-12-31, cache tag `20261231-r1`):** citymeter-shell 0.11.0: a name typed opens what it means, every view has a short link to send, a view about one brand or one company shows all of its places, a place can be kept and set beside another, and the market section says its findings as cards with the people who live round a point and shows the neighbourhoods where this kind of business gathers. No data file changes. This demo's own tests pass.

Contact data, service addresses and area ids of CityMETER out of the published files, quotations out of the documents, and the panel's province list follows the filter. No branch, point, venue, logo or count changes.

- `python3 -I scripts/publication_filter.py`: the evidence links of 8 branches, the pages of 7 brands, the evidence of 1 company, and the source links of 9 brand marks and 3 venue marks are LINE pages: they keep their place and name the site. A second run changes nothing (`--check`).
- Receipts: 78 base and 44 geometry receipts are named by official codes; `baseSha256`, `geometrySha256` and the hashes of the 77 outline files in `data/area-index.json` are computed again with the same recipes (`tests/data.test.js`).
- Province list: after a change from training studios to Pilates and barre the list reads Bangkok 20 at once (0.7.8 still showed the 26 of the filter before, until the next redraw). `tests/provinces.test.js` changes the filter and reads the list.
- `npm test` — **194/194 passed** (Node 22). `tests/publication-contact.test.js` fails on the files of 0.7.8.
- Family checker (hub `scripts/check-new-demo.mjs`): the same two checks as before this release stay open.
- Browser (local, Chromium, pinned MapLibre 5.6.2, no basemap tiles in this environment): branch card with a withheld link at 1440 px and 393 px, brand card and province list at 1440 px, light and dark: no page error, no sideways scroll.
- `scripts/build-receipts.py` ran on invented responses: no address and no id of the service reaches its output. The other builders need the research sheet or the address of the CityMETER service and were not run; they compile and write through the filter.
- Not checked: the live page (this release is not published yet), Safari and Firefox, real map tiles.

# Verification — CityMETER Fitness

ผลตรวจแยกตามระดับ ผลในเครื่องไม่ใช่หลักฐานแทนเว็บจริง ส่วน “Live” บันทึกหลังเผยแพร่บน GitHub Pages เท่านั้น เวลาเป็นเวลาไทย (UTC+7)

| รุ่น | commit | Pages | ไบต์บนเว็บ (`npm run verify:live`) |
|---|---|---|---|
| 0.3.1 | `6775063` (tag r6) · บันทึกผลใน commit ถัดไป | `main` / root · 30 ต.ค. 2569 (Pages run 40975562078 success) | 344 ok · 0 failed (commit `6775063`) |
| 0.3.0 | `a3fdc80` (tag r4) · `7597b34` (tag r5: ฟอนต์ไอคอนอ้างด้วย hash) · บันทึกผลใน commit ถัดไป | `main` / root · 30 ต.ค. 2569 | 344 ok · 0 failed (commit `a3fdc80` และ `7597b34`) |
| 0.2.1 | `8e212d0` (guard เอกสาร handoff ผลเดินตรวจ 0.2.0) · อัปเดตเอกสารนี้ใน commit ถัดไป | `main` / root · 29 ต.ค. 2569 | 158 ok · 0 failed (commit `8e212d0`) |
| 0.2.0 | `621bc47` (โค้ด เอกสาร handoff) · บันทึกผล `c5a1dbd` | `main` / root · 29 ต.ค. 2569 | 157 ok · 0 failed (commit `621bc47`) |
| 0.1.0 | `d1abf70` (โค้ด ข้อมูล เอกสาร) · อัปเดตเอกสารนี้ใน commit ถัดไป | `main` / root · 29 ต.ค. 2569 | 156 ok · 0 failed (commit `d1abf70`) |

## รุ่น 0.3.1 — ตำแหน่งที่เจ้าของยืนยัน · ลิงก์ข้ามทะเบียนศูนย์การค้า

ตามคำขอของเจ้าของ 30 ต.ค. 2569

### 0.3.1 · ลิงก์ของเจ้าของ (Owner-stated + Observed fact)

- ลิงก์สั้นของเจ้าของ redirect ไปหน้าสถานที่ “Physique 57 Erawan” บน Google Maps จุดของสถานที่ 13.7440766, 100.540773 (อ่านจาก Location header 30 ต.ค. 2569)
- ระยะ (haversine): ถึงจุดของ Erawan Bangkok `SC-001278` ในทะเบียน **56 ม.** · ถึงจุดที่หน้าค้นหาสาขาทางการเผยแพร่ (13.7401666, 100.5352367) 739 ม. · จุดของแหล่งถึงจุดของศูนย์ 689 ม.

### 0.3.1 · เขียนชีตวิจัยและอ่านกลับ

- ไฟล์เดิม “CityMETER Fitness Thailand — Research Master 2026-10-26” แก้ล่าสุดก่อนเขียน 30 ต.ค. 2569 00:56 (ไม่มีใครแก้หลังรอบก่อน) · ตรวจหัวคอลัมน์ใหม่ (`AB` notes · `AC` outlet_id · `AO` map_audit_status) และ `AC257` = `POS-FIT-8b70023548ef` (Erawan) ก่อนเขียน
- เขียน 2 เซลล์ผ่าน Chrome ของเจ้าของ: `AO257` `not_field_audited` → `owner_confirmed_located_in_host_20261030` · `AB257` ต่อท้ายบันทึกเดิม (204 → 513 ตัวอักษร) ว่าเจ้าของยืนยันว่าอยู่ใน Erawan Bangkok พร้อมพิกัดและระยะ · คอลัมน์ที่มี data validation (`W`, `AI`) ไม่แตะ
- อ่านกลับ: แถบสูตรตรงทั้งสองเซลล์ (hash ของ `AB257` ตรงแผน) และ export .xlsx ทั้งไฟล์ผ่าน Drive เทียบกับ export ก่อนเขียนทุกแท็บทุกเซลล์ (`verify_write.py`): เซลล์ตามแผน 2 ตรง · เซลล์อื่นเปลี่ยน 0

### 0.3.1 · ข้อมูลและ unit tests

- สร้างข้อมูลจาก export หลังเขียน (`meta.exportSha256` `1534fd54…dd387`, registry snapshot `2eb5532` เดิม): ต่างจาก 0.3.0 เฉพาะแถว Physique 57 Erawan (`admin` point → host, จุดของแหล่งไม่อยู่ใน `points`) · `meta.ownerConfirmedHost` 1 แถว (`SC-001278`, 689 ม.) · `points.source` 28 ตรง README ของชีต · วาดจุดของแหล่ง 27 · จุดของศูนย์ 130
- `npm test`: **99 ผ่าน** — ใหม่: การตรวจแผนที่ของเจ้าของ (`tests/data.test.js`) และข้อความในแผงสาขา + ลิงก์ไป CityMETER ศูนย์การค้า (`tests/views.test.js`)

### 0.3.1 · Live

Chrome ของเจ้าของ (tiles จริง ธีมมืดตามระบบ) 30 ต.ค. 2569 หลัง Pages ของ `6775063` และ CityMETER ศูนย์การค้า `0659c1c` · module ทุกตัวโหลด `?v=20261030-r6` · console ไม่มี error

- `?store=POS-FIT-8b70023548ef` → มุมมองอาคาร หมุด Physique 57 อยู่ที่จุดของ Erawan Bangkok (13.743645, 100.540513, บทบาท `host_registry_reference_point`) · ชิป Erawan Bangkok · “อีก 1 สาขาในอาคารนี้” (Breathe Pilates) · รายละเอียดแหล่งขึ้น “เจ้าของข้อมูลยืนยัน 30 ต.ค. 2569 ว่าสาขาอยู่ใน Erawan Bangkok · จุดที่หน้าทางการเผยแพร่ห่าง 689 ม. จึงไม่ใช้” (AC37)
- `?venue=SC-C1138` (รหัสทะเบียน) → Gaysorn Village เปิดเป็นมุมมองอาคาร URL เปลี่ยนเป็น uuid · หมุด Jetts มีโลโก้ · ลิงก์ “ดูศูนย์นี้ใน CityMETER ศูนย์การค้า” → `shoppingcenter/?venue=SC-C1138` · `?venue=SC-001278` → Erawan Bangkok 2 สาขา และลิงก์กลับ (AC38)
- ปลายทางบน CityMETER ศูนย์การค้า 0.1.5: Gaysorn Village แสดง Jetts ในร้านข้างใน และ Erawan Bangkok แสดง Breathe Pilates Thailand กับ Physique 57 Bangkok พร้อมโลโก้ ลิงก์มาที่เว็บนี้ด้วยรหัสทะเบียนเดียวกัน
- ยังไม่ได้ตรวจบนเว็บจริง: จอ 390 px (ตรวจใน harness แล้ว ไม่ล้นแนวนอน) และธีมสว่างของเว็บนี้

## รุ่น 0.3.0 — แบรนด์มาก่อนสาขา · โลโก้ · แผงสั้น · ถามต่อใน Google · ผูกศูนย์การค้า

ตามคำขอของเจ้าของ 29 ต.ค. 2569 · โลโก้จากไฟล์ zip ที่เจ้าของส่ง · ผูกศูนย์การค้าแล้วเขียนกลับเข้าชีตวิจัย

สาเหตุของข้อ “jet”: แถวของ Jetts ที่ Gaysorn Village ไม่ได้ผูกกับศูนย์การค้าในชีต และแหล่งไม่เผยแพร่พิกัด จึงไม่มีจุดบนแผนที่ (รุ่น 0.2.1 มีจุดเพียง 36 แถว) — แก้ที่ข้อมูล ไม่เดาจากชื่อ

### 0.3.0 · เขียนชีตวิจัยและอ่านกลับ

| รายการ | ผล |
|---|---|
| ไฟล์ | Google Sheets “CityMETER Fitness Thailand — Research Master 2026-10-26” ไฟล์เดิม แท็บ `02_STORES` (ไม่สร้างไฟล์ใหม่ ไม่อัป xlsx) |
| ก่อนเขียน | export ล่าสุดผ่าน Drive 00:41 น. ทุกแท็บตรงกับ export ที่ใช้วางแผน · หัวคอลัมน์ AC/AK/AL/AU–AZ ตรงแผน · แผน 908 เซลล์ใน 157 แถว (ทุกเซลล์เดิมว่างหรือ `not_matched`) |
| วิธีเขียน | ใน Chrome ของเจ้าของ (บัญชีเจ้าของ ลงชื่อเอง): ไปที่เซลล์ผ่าน Name Box แล้ววางค่าตามแผนทีละช่วงแถวที่ติดกัน 52 ช่วง · ก่อนวางแต่ละช่วงอ่าน `outlet_id` (AC) ของทุกแถวในช่วงเทียบแผน · หลังวางอ่านเซลล์ท้ายช่วงกลับ (AL, AX, AZ) — แถวนำร่อง 4–5 อ่านกลับผ่าน Drive ก่อนเขียนส่วนที่เหลือ |
| อ่านกลับ | แถวนำร่อง 00:52 น. แล้ว export ทั้งไฟล์ผ่าน Drive 00:56 น. เทียบ 18 แท็บ: **908 เซลล์ตรงแผน · ไม่มีเซลล์อื่นเปลี่ยน · `common_retail_registry_revision` เป็นวันที่จริง** (`2026-10-26`) |
| guardrail | ไม่มี data validation แบบปฏิเสธในคอลัมน์ที่เขียน ไม่แตะ protected range ไม่ลบแถว ไม่ใช้ Undo |

### 0.3.0 · Unit tests และ LDS parity

- `npm test`: **97 ผ่าน** — ใหม่ `tests/logos.test.js` (ทะเบียนโลโก้แบรนด์ 126 ไฟล์ตรง SHA-256 การแปลงมีบันทึก · โลโก้ศูนย์การค้า 56 ไฟล์ ต้นฉบับหรือย่อขนาดที่บันทึก · chip ไม่รับไฟล์นอก `assets/` · ปุ่ม Google ตามมุมมอง) · fixture ใหม่ตามข้อมูลที่ผูกศูนย์การค้า: ข้อค้นพบแรก 25/20/17 = 62/167 (37%) สตูดิโอ 36/62 กับ 32/105 · จุด 157 แถว (28 + 129) · ศูนย์การค้า 128 แห่ง (13 แห่งทะเบียนยังไม่มีจุด) · `meta.venueLinks` · Fitness First → ปทุมวัน · วัฒนา (เท่ากัน 2) · Space Gym และ Fitness24Seven → กระจาย · release: tag `20261030-r4` (เผยแพร่ครั้งแรก) แล้ว `20261030-r5` ทุกไฟล์และ module (รวม `js/logos.js` `js/ask.js`) version 0.3.0 · ใหม่ `tests/icons.test.js` (ฟอนต์ไอคอนตรง contract และ stylesheet อ้างด้วย hash ของเนื้อไฟล์)
- LDS parity: **115 ok, 0 failed** (30 ต.ค. 2569, ไฟล์ LDS SHA-256 `d3085cbc…432d96`)
- pictogram: ชุดย่อยใหม่ 12 รูป 2,120 B (`73ec4866…`) เพิ่ม ai · streetview · maps · building จากต้นฉบับ Material Symbols Rounded (Apache-2.0) · 8 รูปเดิมเส้นเหมือนเดิม

### 0.3.0 · Rendered (Chromium ในสภาพแวดล้อมสร้างงาน, tile สังเคราะห์ — ไม่ใช่หลักฐานเว็บจริง)

1440×900 และ 390×844 สว่าง/มืด: หน้าแรก · สาขา Jetts Black Gaysorn Village (โลโก้ + แบรนด์ก่อนสาขา ป้ายสถานะ fact chips ปุ่ม Google AI · Maps · Street View ใกล้อาคาร กล้องมุมอาคาร) · ศูนย์การค้า Gaysorn Village · เขตปทุมวัน · `?search=jet` (โฟกัสปทุมวัน 5 สาขา 3 จุดที่ Gaysorn Village · Siam Square One · Stadium One) · กราฟแบรนด์ · ตาราง · ศูนย์ที่ทะเบียนยังไม่มีจุด (Cloud 11 → เขตพระโขนง, Esplanade Ratchada → กรุงเทพมหานคร) — ไม่มี error ของผลิตภัณฑ์ใน console ไม่มี horizontal overflow

### 0.3.0 · Live

https://montri-th.github.io/fitness/ · 30 ต.ค. 2569 · Chrome 156 บน macOS ของเจ้าของ (tiles จริง, 1710×851, ธีม Auto = มืด แล้วสลับสว่าง) และเบราว์เซอร์ของ Claude desktop app (จำลอง 375×812)

| รายการ | ผล |
|---|---|
| เผยแพร่ r4 | push `a3fdc80` เวลา 01:13 น. · Pages run 40928830271 success 01:14 น. · หน้าเว็บเสิร์ฟ tag `20261030-r4` · `npm run verify:live` **344 ok, 0 failed** |
| เดินตรวจ r4 | `?search=jet` → โฟกัสเขตปทุมวัน 5 สาขา จุดในจอ 3 จุดที่ Gaysorn Village · Siam Square One · Stadium One (รุ่น 0.2.1 ไม่มีจุดของ Jetts ในเขตนี้) · กล่องค้นหาคืนค่า “jet” จาก URL ไม่มี error · สาขา Jetts Black Gaysorn Village → มุมมองอาคาร zoom 19.65 pitch 75 อาคาร Gaysorn Village เป็นสีข้อมูล x-ray ทำงาน หมุดมีโลโก้ · ศูนย์การค้า Gaysorn Village เปิดอาคารเดียวกัน |
| พบ (แก้ใน r5) | ไอคอนของปุ่ม ถาม Google AI · Google Maps · Street View เป็นกล่องว่าง: หน้าเว็บใช้ไฟล์ฟอนต์ pictogram ของรุ่น 0.2.1 ที่ URL เดิม (ไม่มี version) ขณะที่โหลด URL เดียวกันใหม่ได้รูปครบ — วัดบน canvas: 4 รูปใหม่ได้ ink เท่ากันหมด 476 px (กล่อง) · สำเนาใหม่ 237 · 268 · 675 · 545 |
| เผยแพร่ r5 | push `7597b34` เวลา 01:19 น. · Pages run 40929708776 success 01:20 น. · tag `20261030-r5` · ฟอนต์ `material-pictogram-300.woff2?v=73ec4866` · `verify:live` **344 ok, 0 failed** |
| เดินตรวจ r5 | ไอคอนทั้ง 4 แสดงถูก (ink 232 · 244 · 645 · 531 ต่างกันตามรูป) ทั้งธีมมืดและสว่าง · หน้าแรก: 37% · วัฒนา 25 · ปทุมวัน 20 · คลองเตย 17 · 62 จาก 167 · Cloud 11 (ทะเบียนยังไม่มีจุด) เปิดที่เขตพระโขนง ไม่มีปุ่ม Street View · ลิงก์: AI Mode `/search?udm=50` คำถามขึ้นต้น “Jetts สาขา Black Gaysorn Village …” · Maps `/maps/search/` · Street View `map_action=pano` ที่จุดของศูนย์ · ทุกลิงก์ `target=_blank` `rel=noopener noreferrer` · **console ไม่มี error** ตลอดการเดิน (หน้าแรก → สาขา → ศูนย์การค้า → ศูนย์ที่ไม่มีจุด) |
| มือถือ 375×812 | tag r5 · แผงสาขา: โลโก้ + Jetts ก่อนชื่อสาขา ป้ายสถานะ fact chips · ไม่มี horizontal overflow · ขณะที่แผงเบราว์เซอร์ถูกซ่อน (`visibilityState = hidden`) รูปโลโก้แบบ lazy โหลดแล้ว 18 จาก 47 ที่เหลือรอจนแผงแสดง — ไม่ใช่ error ของเว็บ |

ข้อสังเกต: หน้าที่ HTML ถูก cache ไว้ตอน r4 ยังใช้ไฟล์ของ r4 จนครบ `max-age=600` ของ GitHub Pages (พบหนึ่งครั้งระหว่างเดินตรวจ) หลังจากนั้นได้ r5 เอง

## รุ่น 0.2.0 — มุมมองอาคาร · รายการเดียวต่ออาคาร · สี 41 ระดับ

ตามคำขอของเจ้าของ 29 ต.ค. 2569 และกติกาประจำ: สเกลสีใช้ครบ 41 ค่าของ LDS

การตีความข้อ 3: ชีต Fitness มีประชากรสาขาชุดเดียว (`02_STORES`; แท็บ 03/08/09 เป็นมุมมองของชุดเดียวกัน ห้ามบวก) จึงทำเป็น **รายการเดียวต่ออาคาร** = สาขาที่ชีตผูกกับศูนย์การค้าที่ตำแหน่งตกในอาคาร + สาขาที่จุดของตัวเองตกในอาคาร นับครั้งเดียว ไม่เปลี่ยนจำนวนของพื้นที่

### 0.2.0 · Unit tests (`npm test`)

85 tests ผ่านทั้งหมด (Node 22, 29 ต.ค. 2569) — เพิ่มหรือแก้จาก 0.1.0:

- `tests/camera.test.js` (ใหม่): ทิศผนังหลัก · มุมสองด้าน = ผนัง + 45° แนวทแยงที่ใกล้ bearing เดิม · หลบอาคารที่ยืนขวางระหว่างกล้องกับอาคาร · fit เต็มกรอบว่าง (กึ่งกลาง ด้านหนึ่งชน อีกด้านอยู่ใน) · อาคารเล็กหยุดที่ zoom สูงสุดและอยู่กึ่งกลาง
- `tests/venue-xray.test.js` (ใหม่): ผนัง หลังคา เส้นขอบ รู และ MultiPolygon · hit test · custom layer วาดเฉพาะ 3D จาก zoom 13 พร้อม scissored depth clear · ลำดับชั้น: มวลอาคารอยู่ใต้ป้ายทั้งหมด x-ray อยู่เหนือชื่อถนน
- `tests/building-join.test.js`: ชิ้นอาคารที่ถูกตัดที่ขอบ tile เป็นอาคารเดียว (id เดียวกันที่อื่นไม่รวม) · building:part ในเส้นรอบ `hide_3d` และชิ้นที่มีจุดเดียวกันเป็นอาคารเดียว · `joinBuildings` คืนศูนย์การค้าที่ตำแหน่งตกในอาคาร
- `tests/massing.test.js`: `featuresOf` `obstaclesNear` `fitPointsOf` · จุดสำหรับจัดกรอบคือรูปที่วาดที่ zoom ของอาคาร (สี่เหลี่ยม 20 ม. กว้าง 22.4 ม. ที่ zoom 18 และ 29.6 ม. ที่ zoom ไกล) · ฉาก eye ทำให้อาคารด้านหน้าโปร่ง
- `tests/scales.test.js`: ramp 41 ระดับตามลำดับค่า (ต่ำสุดระดับ 0 สูงสุดระดับ 40 ค่าเท่ากันระดับเดียว) · คำอธิบายวาดครบ 41 ช่องพร้อมตัวเลขอ้างอิง · ช่องศูนย์เฉพาะเมื่อมีศูนย์ · ตัวเลขบนสีที่หมึกทั้งสองอ่านไม่พออยู่บนแผ่นรอง
- `tests/views.test.js`: รายการเดียวต่ออาคาร — ศูนย์การค้าแสดงสาขาที่ผูกไว้และสาขาที่จุดตกในอาคารเดียวกันในรายการเดียว ไม่ซ้ำ บรรทัดขอบเขตระบุอาคาร OpenStreetMap และสาขาที่จุดตกในอาคารของศูนย์การค้าลิงก์ไปศูนย์การค้า
- `tests/insight.test.js`: ชั้นเขต/อำเภอและกรอบจังหวัดใช้ ramp (เขตวัฒนา 21 = ระดับ 40 `#213E70`, ค่า 1 = ระดับ 0 `#F4F0E7`, กรุงเทพมหานคร 186 ปิดกรอบจังหวัดที่ระดับ 40)
- `tests/release.test.js`: cache tag `20261029-r2` ทุกไฟล์และทุก module (รวม `js/venue-xray.js`) · version 0.2.0 ตรงกันทุกเอกสาร · GeoJSON ทุก source ใช้ `GEOJSON_MAXZOOM` (24) สูงกว่า `BUILDING_MAX_ZOOM` (21) อย่างน้อยสองระดับ

### 0.2.0 · LDS parity

`npm run check:lds -- --lds <Landometer-Design-System-v0.9.7.md>` (SHA-256 `d3085cbc…432d96`) — **115 ok, 0 failed** (29 ต.ค. 2569) ค่าสีที่ ramp ใช้คือ LUT 41 ค่าชุดเดิมของ `count` ที่ตรวจในชุดนี้

### 0.2.0 · ข้อมูลจริงกับข้อ 3

- จุดของสาขาเอง 28 จุด (Observed fact, `data/fitness.json`): จุดที่ใกล้ตำแหน่งในทะเบียนของศูนย์การค้าทั้ง 7 แห่งที่สุดห่าง 722 ม. และไม่มีสองจุดใดห่างกันไม่ถึง 150 ม.
- ดังนั้นวันนี้รายการของศูนย์การค้าแต่ละแห่งเท่ากับสาขาที่ผูกด้วย venue id (Fifty Fifth Thonglor 2 สาขา อีก 6 แห่ง แห่งละ 1 สาขา) และอาคารของสาขาที่มีจุดมีสาขาเดียว — กลไกรวมรายการพร้อมสำหรับข้อมูลรอบถัดไป ไม่ได้เปลี่ยนรายการใดในข้อมูลรอบนี้ (Inference จากระยะห่าง)

### 0.2.0 · Rendered harness (ในเครื่อง ไม่ใช่เว็บจริง)

Playwright + Chromium + MapLibre 5.6.2 จาก npm · OpenFreeMap ถูกบล็อกในสภาพแวดล้อมสร้างงาน จึงใช้ **tile อาคารสังเคราะห์**: อาคารเป้าหมายบนจุด (Summer Hill 70×45 ม. สูง 28 ม., Gaysorn 90×55 ม. สูง 46 ม., สาขาที่มีจุด 40×30 ม. สูง 18 ม.) ตึกสูง 90–120 ม. สี่หลังบนแนวทแยง ±75 ม. และอาคารเตี้ยรอบ ๆ ไม่มี basemap และชื่อถนนจริง

| ฉาก | zoom · pitch/fov | bearing | อาคารด้านหน้าที่โปร่ง | อาคารที่วาด / กรอบว่าง (กว้าง × สูง) |
|---|---|---|---|---|
| ศูนย์การค้า Summer Hill (ลิงก์) 1440×900 สว่าง | 19.56 · 75/24 | −115° | 1 | 0.94 × 0.84 อยู่ในกรอบ |
| ศูนย์การค้า Gaysorn Amarin มืด | 19.06 · 75/24 | 170° | 0 | 0.90 × 0.94 อยู่ในกรอบ |
| สาขาที่มีจุด (ลิงก์) | 20.20 · 75/24 | 144.8° | 3 | 0.94 × 0.86 อยู่ในกรอบ |
| กดอาคารบนแผนที่จากมุมมองอำเภอ (หนึ่งสาขา → เปิดสาขา) | 20.27 · 75/24 | 144.8° | 3 | 0.94 × 0.85 อยู่ในกรอบ |
| ลากแผนที่แล้วแตะอาคาร (x-ray hit test) | 19.56 · 75/24 | −115° | 1 | 0.94 × 0.84 จัดกรอบใหม่ |
| ปิด 3D | 19.08 · 0 | 0° | — | ฐาน 0.51 × 1.00 อยู่ในกรอบ |
| 390×844 sheet เปิด | 18.85 · 75/24 | −115° | 1 | 0.94 × 0.79 ของพื้นที่เหนือ sheet |
| 390×844 ปิด sheet | 18.00 · 75/24 | −115° | 1 | 0.94 × 0.27 |
| 390×844 สาขาที่มีจุด มืด | 19.50 · 75/24 | 144.8° | 1 | 0.94 × 0.81 |

- ทุกฉาก 3D: x-ray วาดอาคาร (46 สามเหลี่ยม: ผนังและหลังคา) และปิดเองเมื่อปิด 3D · หัวแผงกับรายการ “สาขาใน {ศูนย์การค้า}” ตรงกัน · legend 41 ช่อง · ไม่มี horizontal overflow · ไม่มี console error จากผลิตภัณฑ์ (มีเพียง warning ของ layer basemap ที่ tile สังเคราะห์ไม่มี)
- ฉากทั่วไป 21 ฉาก (หน้าแรกสองธีม จอแคบ เขต เขตที่ไม่มีสาขา ศูนย์การค้า สาขา แบรนด์ ทั้งประเทศ จังหวัด สถานะประกาศ กราฟ 3 มุมมอง ตาราง วิธีใช้): ไม่มี overflow · ภาพแรก 38% วัฒนา · ปทุมวัน · คลองเตย ตรง snapshot · มีเพียง 404 ของ glyph ที่ stub ไว้
- สิ่งที่พบและแก้ในรอบนี้: (1) อาคาร 40 ม. ได้แค่ครึ่งกรอบเพราะเพดาน zoom 19.5 ของ Shopping centers → `BUILDING_MAX_ZOOM` 21 และ `GEOJSON_MAXZOOM` 24 · (2) กดอาคารจากมุมมองเขตแล้วอาคารเหลือ 0.88 ของกรอบ เพราะจัดกรอบด้วยรูปที่วาดตอนเริ่ม (ขยายออก 4.8 ม.) → จัดกรอบด้วยรูปที่วาดที่ zoom ของอาคาร (`fitPointsOf`) · (3) ป้ายเขตยังทับอาคารจากชุดป้ายตาราง → ข้ามตำแหน่งที่ทับอาคาร

### 0.2.0 · Live

https://montri-th.github.io/fitness/ · 29 ต.ค. 2569

| รายการ | ผล |
|---|---|
| เผยแพร่ | push `621bc47` ไป `main` เวลา 20:44 น. · หน้าเว็บเสิร์ฟ cache tag `20261029-r2` ภายในราว 40 วินาที |
| ไบต์บนเว็บ | `npm run verify:live` กับ manifest ของ commit `621bc47` เวลา 20:45 น. — **157 ok, 0 failed** (156 ไฟล์ที่เผยแพร่ รวม `js/venue-xray.js` และ `/` ที่เสิร์ฟไบต์เดียวกับ `index.html`) |
| commit ของเอกสารนี้ | แก้เฉพาะไฟล์นี้ ไบต์ของ commit นั้นตรวจด้วย `verify:live` อีกรอบหลัง push — ผลอยู่ในใบรับของ bundle ไม่เขียนผลของตัวเองลงในไฟล์ที่ตรวจ |
| โค้ดบนเว็บจริงใน Chromium (tile สังเคราะห์) | Playwright เปิด URL จริงผ่าน proxy ของสภาพแวดล้อมสร้างงาน ไฟล์ทุกไฟล์มาจาก GitHub Pages ด้วย tag `20261029-r2` (45–47 ไฟล์ต่อฉาก) · unpkg และ OpenFreeMap ถูกบล็อก จึงใช้ MapLibre 5.6.2 จาก npm และ tile อาคารสังเคราะห์ชุดเดียวกับข้างบน · 11 ฉาก (9 ฉากมุมมองอาคาร + หน้าแรก desktop สว่าง และ 390 px มืด): ผลตรงกับตารางในเครื่องทุกค่า ไม่มี console error จากผลิตภัณฑ์ ไม่มี horizontal overflow · legend 41 ช่อง |
| เดินตรวจบน basemap และอาคาร OSM จริง | 20:45 น. Claude in Chrome ไม่ได้เชื่อมต่อ · เดินตรวจภายหลัง (เริ่ม 21:52 น.) ในเบราว์เซอร์ของ Claude desktop app — ผลด้านล่าง |

เดินตรวจรุ่น 0.2.0 บนเว็บจริงในเบราว์เซอร์ของ Claude desktop app (tiles และอาคาร OpenFreeMap จริง, GPU ของเครื่องเจ้าของ) จำลองจอ 1440×900 และ 390×844 ทั้งสองธีม วัดด้วยสคริปต์ในหน้า (`focusShape().rings` ที่วาดจริง เทียบ `visibleBox()`):

| ฉาก | zoom | bearing | อาคารด้านหน้าที่โปร่ง | อาคารที่วาด / พื้นที่ว่าง (กว้าง × สูง) |
|---|---|---|---|---|
| ศูนย์การค้า Summer Hill (ลิงก์) สว่าง | 19.28 | 91.5° | 19 | 0.94 × 0.54 อยู่ในกรอบ |
| ศูนย์การค้า Gaysorn Amarin มืด | 18.70 | −124.5° | 4 | 0.94 × 0.86 อยู่ในกรอบ |
| สาขา FITFAC เอกมัย | 18.71 | −129.4° | 6 | 0.94 × 0.55 · ผู้ใช้ลากแผนที่แล้วแตะอาคาร → กลับมาเท่าเดิม |
| ปิด 3D แล้วเปิดอีกครั้ง | 18.35 → 18.71 | 0° → −129.4° | — | ฐาน 0.47 × 1.00 → 0.94 × 0.55 |
| เขตวัฒนา แล้วกดอาคารบนแผนที่ (หนึ่งสาขา → RSM Academy — Asoke) | 19.89 | 56.2° | 10 | 0.94 × 0.42 อยู่ในกรอบ |
| 390×844 Fifty Fifth Thonglor สว่าง: sheet เปิด / ปิด | 19.19 / 18.25 | 140.9° | 3 / 2 | 0.94 × 0.32 / 0.94 × 0.14 |
| 390×844 สาขา Sathorn (Physique 57 Bangkok) มืด | 19.19 | 31.2° | 11 | 0.94 × 0.34 อยู่ในกรอบ |

- สาขาที่มีจุดของตัวเองทั้ง 28 จุด เลือกทีละจุด (สองรอบ): **14 จุดตกในอาคาร OSM ที่วาด** — ทุกจุดได้ eye 75/24 มุมอาคาร ด้านที่ชนกรอบ 0.94 (หนึ่งจุด 0.88 × 0.94 คือด้านสูงชน) อยู่ในพื้นที่ว่างทั้งหมด zoom 17.54–20.01 หันหาอาคารหนึ่งครั้งเมื่ออาคารมาถึง · **14 จุดไม่ตกในอาคารใด** (วัด 4 จุด: ขอบอาคารที่ใกล้ที่สุดห่าง 3, 8, 39 และ 78 ม.) → กรอบ 90 ม. รอบจุดที่ zoom 18 คง bearing เดิม ไม่ยืมอาคารข้างเคียงมาเป็นของสาขา
- รายการของศูนย์การค้า: Summer Hill 1 · Gaysorn Amarin 1 · Fifty Fifth Thonglor 2 สาขา หัวแผง รายการ และหมุดตรงกัน · legend 41 ช่อง · ไม่มี horizontal overflow
- ป้ายเขตไม่ทับกรอบอาคารบนจอ (ตรวจที่ FITFAC เอกมัย) · ชื่อถนนไม่ขึ้นบนอาคาร
- **Console: พบ “Uncaught TypeError: Cannot read properties of undefined (reading 'key')”** 6 ครั้งในแท็บแรก และ 5 ครั้งในแท็บใหม่ระหว่างเลือกสาขาครบ 28 จุด · จับได้ด้วย wrapper ในหน้า: เกิดใน MapLibre `SourceCache._updateRetainedTiles` ของ source `openmaptiles` (vector, maxzoom 14) ที่ cover zoom 13 กล้อง zoom 13.79 pitch 75 ระหว่างบินจากอาคารหนึ่งไปอีกอาคาร — แก้ในรุ่น 0.2.1
- หมายเหตุ: ระหว่างทดสอบลากแผนที่ แอปแจ้งว่าหน้าเว็บเขียน clipboard จาก input จำลอง เว็บนี้ไม่มีโค้ดเขียน clipboard

## รุ่น 0.2.1 — กัน error ของ MapLibre ที่พบตอนเดินตรวจ

สาเหตุ (ตรวจกับโค้ด MapLibre 5.6.2): `_updateRetainedTiles` เช็กว่า tile ที่ยังไม่มีข้อมูลถูกลูกทั้งสี่คลุมแล้วหรือยัง เมื่อ cover zoom + 1 ≤ maxzoom ของ source แต่กล้องเอียงทำให้ tile ใกล้กล้องอยู่ที่ maxzoom แล้ว ซึ่ง `children()` คืนลูก overscaled ตัวเดียว ถ้าลูกตัวนั้นถูกเก็บไว้ (เพิ่งโหลดตอนซูมลึก) `children[1]` จึงไม่มีและ frame นั้น throw — Shopping centers เคยเจอแบบเดียวกันบน GeoJSON ที่ maxzoom 18

แก้: `js/maplibre-guard.js#guardRetainedTiles` (ติดตั้งทุกครั้งที่ style โหลด ใช้เฉพาะ MapLibre 5.6.2) เติมรายการลูกของ tile กลุ่มนั้นเป็นลูก overscaled ตัวเดียวกันสี่ช่อง ให้อ่านแบบเดียวกับกติกา overzoom ของ MapLibre เอง ส่วนอื่นไม่เปลี่ยน

- `npm test`: **90 ผ่าน** — เพิ่ม `tests/maplibre-guard.test.js` (จำลองโค้ด 5.6.2: ไม่มี guard throw `reading 'key'`, มี guard ไม่ throw และนับว่าคลุมแล้วเฉพาะเมื่อลูกถูกเก็บ, ไม่ติดตั้งกับรุ่นอื่น, รุ่นที่ guard ตรงกับ `MAP_VERSION`) · release test: tag `20261029-r3` และ `js/maplibre-guard.js` ใน import map
- LDS parity: 115 ok, 0 failed
- ทำซ้ำใน Chromium ของสภาพแวดล้อมสร้างงาน (tile อาคารสังเคราะห์) โดยเลื่อนกล้อง pitch 75 จาก zoom 19.5 ออกเป็นขั้นจนถึง 13.6 เหนืออาคาร 3 รอบ: **เว็บจริงรุ่น 0.2.0 error 7 และ 8 ครั้ง (ทุกครั้งที่ขั้น zoom 13.9) · โค้ดรุ่น 0.2.1 error 0 ครั้งทั้งสองรอบ** และการบินระหว่างอาคาร 9 ครั้งไม่มี error

### 0.2.1 · Live

https://montri-th.github.io/fitness/ · 29 ต.ค. 2569

| รายการ | ผล |
|---|---|
| เผยแพร่ | push `8e212d0` เวลา 22:39 น. · Pages run 40903828310 success · หน้าเว็บเสิร์ฟ tag `20261029-r3` เวลา 22:40 น. |
| ไบต์บนเว็บ | `npm run verify:live` กับ manifest ของ commit `8e212d0` เวลา 22:40 น. — **158 ok, 0 failed** (157 ไฟล์ที่เผยแพร่ รวม `js/maplibre-guard.js` และ `/`) |
| commit ของเอกสารนี้ | แก้เฉพาะไฟล์นี้ ไบต์ของ commit นั้นตรวจด้วย `verify:live` อีกรอบหลัง push — ผลอยู่ในใบรับของ bundle |
| เบราว์เซอร์ของ Claude desktop app (tiles จริง) | แท็บใหม่ 1440×900: ทุกไฟล์ใช้ tag `20261029-r3` · guard ติดตั้งบน MapLibre 5.6.2 · เลือกสาขาที่มีจุดครบ 28 จุดอีกรอบ: กรอบกล้องเท่ารอบ 0.2.0 ทุกค่า (14 จุดในอาคาร ด้านที่ชนกรอบ 0.94 · 14 จุดนอกอาคาร กรอบ 90 ม.) · **console ไม่มีข้อความเลย** (รุ่น 0.2.0 มี error 5 ครั้งในการเดินแบบเดียวกัน) · หมุนล้อเมาส์ซูมออกจากมุมมองอาคาร RSM Academy (pitch 75) จาก 19.96 ถึง 11.85 ผ่าน 13–14: ไม่มีข้อความ |
| Chromium ของสภาพแวดล้อมสร้างงาน (URL จริง, tile สังเคราะห์) | เลื่อนกล้อง pitch 75 จาก 19.5 ออกถึง 13.6 สามรอบ และบินระหว่างอาคาร 9 ครั้ง: guard ติดตั้ง error 0 ครั้ง (รุ่น 0.2.0: 7 และ 8 ครั้ง) |

ข้อสังเกต (ยังไม่แก้ ให้เจ้าของตัดสิน): MapLibre 5.6.2 ส่ง `movestart` ของการซูมด้วยล้อเมาส์โดยไม่มี `originalEvent` จึงไม่ถูกนับเป็น “ผู้ใช้ขยับกล้อง” (`state.userCamera`) — ตอนนี้ไม่เกิดผล เพราะกล้องหันหาอาคารใหม่เฉพาะเมื่อ id ของชิ้นอาคารเปลี่ยน และไม่พบการหันกลับระหว่างทดสอบ ถ้าต้องการกันไว้ให้ฟัง event `wheel` ของแผนที่ด้วย

## รุ่น 0.1.0

### 1. Unit tests บนข้อมูลจริง (`npm test`)

65 tests ผ่านทั้งหมด (Node 22, 29 ต.ค. 2569) — สาระที่ตรวจ:

- `tests/data.test.js`: 378 แถวถอดครบ ไม่มีแถวตก id ไม่ซ้ำ · ตัวเลขหัวตารางตรงกับ README ของชีต (126 แบรนด์ · 378 · 352 · 28 · 44 · 48) · จำนวนแถวต่อแบรนด์ทุกสถานะ · หน่วยนับตามสถานะ · ความเป็นสมาชิกพื้นที่และวิธีของทุกแถว · conflict ไม่ถูกวาง · จุด 36 แถว (28 + 8 ของศูนย์การค้า) ไม่สร้างพิกัด · ศูนย์การค้า 7 แห่ง เขตตรงทะเบียน · บริษัทและความสัมพันธ์ join ด้วย id ครบ · ไม่มีที่อยู่ เบอร์โทร ลิงก์แผนที่ บันทึก หรือข้อความ README ในไฟล์ที่เผยแพร่ · ขอบเขต 928 เขต/อำเภอ 77 จังหวัด 77 ไฟล์ · digest ของใบรับ 78 ใบตรงกับดัชนีและ meta
- `tests/insight.test.js`: ข้อค้นพบแรกค่าเริ่มต้น (BKK · 1039/1007/1033 · 21/19/16 · 56/147 · 39 · สตูดิโอ 35/56 กับ 28/91 · เมืองภูเก็ต 17) · กติกาค่าเท่ากัน (Jetts → ปทุมวัน, Fitness First → กระจาย 11 เขต) · ตามตัวกรอง · EVID-05 (928 เขต, 857 measured_zero, no_data ไม่ใช้) · กรอบจังหวัด · คำ เขต/อำเภอ
- `tests/views.test.js`: ทุกมุมมองของแผงจบด้วย provenance หนึ่งบรรทัด · ข้อความข้อค้นพบ · สถานะอื่นแยกบรรทัด · ไม่อยู่ในอันดับ · บัตรแบรนด์ (บทบาทรวมต่อบริษัท ผู้ลงทุน บริษัทเดียวกัน ไม่มีคำว่าอิสระ) · missing ไม่เป็นศูนย์ · คำแปลครบทุก code ที่ข้อมูลใช้ · กราฟ · breadcrumb และลิงก์ production · series/รูปทรง (ไม่มีดาว) · ตัวกรอง escape ข้อความ
- `tests/scales.test.js`: LUT 41 ค่าของ `count`, สีระดับ, theme.css ไม่มีค่า analytical ใน dark, ระดับเรขาคณิต 1–2–5 อัตรา 2, EVID-05, contrast ของตัวเลขบนสี ≥ 4.5:1
- `tests/release.test.js`: cache tag เดียวทุกไฟล์และทุก module ใน import map · version เดียวกันทุกเอกสาร · JSON ผ่าน schema · ไม่มีลิงก์เอกสารส่วนตัว credential สเปรดชีต หรือไลบรารี LDS ใน tree
- `tests/frames.test.js` · `massing.test.js` (Aha 3 เขตต้องใช้ 16 tiles z14 = `MAX_TILES`, ไม่ถูกตัด) · `pins.test.js` · `building-join.test.js` · `geometry.test.js` · `mvt.test.js` · `map-style.test.js`

### 2. LDS parity (`npm run check:lds -- --lds <Landometer-Design-System-v0.9.7.md>`)

ไฟล์ LDS ของ Project (SHA-256 `d3085cbc0a50195f1cbf0c77b1d77c0d19b84364daf2948eb367348d65432d96` ตรงค่าที่อนุมัติ) — **115 ok, 0 failed** (29 ต.ค. 2569): release/colorSet, `count` light และ dark (LUT 41 ค่า anchors scaleVersion classes 3/5/7/9 noData zeroOutline), `assets/theme.css` foundation 17 บทบาท map roles 6 dataState series 1–10 fill + ink ทั้งสองธีม count 5 ระดับ (light เท่านั้น), รูปทรง 10 แบบตามลำดับ LDS

ความต่างที่รายงานต่อเจ้าของ (ไม่เลือกข้างเงียบ ๆ): ในไฟล์ LDS 0.9.7 record ของ scale `count` ฝั่ง dark ระบุ noData `#3B4849` / zeroOutline `#BAC6C0` ขณะที่ `machine.tokens.dataState` ระบุ dark `#404844` / `#93A398` — แผนที่ใช้ treatment ของ EVID-05 (`dataState`) เหมือน Restaurants และ Pharmacy

ไฟล์ใน `assets/` (ตรวจ 29 ต.ค. 2569): 25 ไฟล์ (ฟอนต์ `fonts.css` ไอคอน nav-7 favicon และไฟล์สัญญาอนุญาต) ตรง SHA-256 ใน `assetFiles` ของ LDS · `material-pictogram-300.woff2/.json` เป็นข้อยกเว้นทดลองของเจ้าของ (22 ต.ค. 2569, ไม่อยู่ในทะเบียน LDS — ใช้ไบต์เดียวกับ Luxury Brands) · `theme.css` เป็นไฟล์ของผลิตภัณฑ์ ตรวจค่าด้วย parity ข้างบน

### 3. Rendered harness (ในเครื่อง ไม่ใช่เว็บจริง)

Playwright + Chromium + MapLibre 5.6.2 จาก npm (unpkg และ OpenFreeMap ถูกบล็อกในสภาพแวดล้อมสร้างงาน — tiles เป็น tile ทดสอบ `tests/fixtures/mvt-sample.pbf` ซ้ำทุกตำแหน่ง ไม่มี glyph จึงไม่มี basemap และมวลอาคารจริง) 21 ฉาก ที่ 1440×900 และ 390×844 ทั้งสองธีม:

- หน้าแรก (สองธีม จอกว้างและจอแคบ) · sheet บนจอแคบ · เขตวัฒนา · เขตพระนคร (measured zero) · ศูนย์การค้า (eye preset pitch 75) · สาขาที่มีจุดและไม่มีจุด · แบรนด์ Fitness First (กระจาย) และ Jetts (เขตเดียว) · ทั้งประเทศ · จังหวัดภูเก็ต · สถานะประกาศเปิด (กระจาย) · กราฟ 3 มุมมอง · ตาราง · วิธีใช้
- ทุกฉาก: ไม่มี horizontal overflow ของหน้า แผง และแถบเครื่องมือ · launch state = ready · ไม่มี console error จากผลิตภัณฑ์ (มีเพียง 404 ของ glyph ที่ stub ไว้)
- สิ่งที่แก้จากการดูภาพ: แท่งกราฟแบรนด์ไม่มีสี (เพิ่ม `.bar-fill[class*="category-"]`) · ระยะห่างรูปทรงกับชื่อแบรนด์ · โฟกัสตัดผ่านค่าเท่ากัน (Jetts/Fitness First) → กติกาค่าเท่ากันและ “กระจาย” · บริษัทเดียวกันหลายบทบาท → รวมเป็นบรรทัดเดียว

### 4. Live

https://montri-th.github.io/fitness/ · 29 ต.ค. 2569

| รายการ | ผล |
|---|---|
| เผยแพร่ | GitHub Pages ของ `montri-th/fitness` จาก `main` / root ตั้งผ่าน Settings → Pages ในเบราว์เซอร์ของเจ้าของ (หน้าแสดง “GitHub Pages source saved.”) เพราะ Pages API ตอบ 403 จากสภาพแวดล้อมสร้างงาน |
| ไบต์บนเว็บ | `npm run verify:live` กับ manifest ของ commit `d1abf70` เวลา 19:20 น. — **156 ok, 0 failed** (155 ไฟล์ที่เผยแพร่ และ `/` ที่เสิร์ฟไบต์เดียวกับ `index.html`) |
| commit ของเอกสารนี้ | แก้เฉพาะไฟล์นี้ ไบต์ของ commit นั้นตรวจด้วย `verify:live` อีกรอบหลัง push — ผลอยู่ในบันทึกส่งงาน ไม่เขียนผลของตัวเองลงในไฟล์ที่ตรวจ |
| โหลดใหม่ | 67 resources ไม่มีสถานะ ≥ 400 · cache tag เดียว `20261029-r1` · ไม่มี error หรือ warning ใน console |

เดินตรวจใน Chrome ของเจ้าของ (viewport 1710×851 CSS px, DPR 2) บน basemap และมวลอาคารจริง:

- **หน้าแรก (ธีมมืด, Auto):** 38% · วัฒนา · ปทุมวัน · คลองเตย 56/147 · ระบุได้แค่จังหวัด 39 · สตูดิโอ 63% (35/56) เทียบ 31% (28/91) · นอกกรุงเทพมหานคร อำเภอเมืองภูเก็ต 17 — ตรง snapshot ใน brief · กล้อง zoom ≈ 13 pitch 56 · มวลอาคารในโฟกัส 30,293 รูป
- **เขต ศูนย์การค้า breadcrumb:** เขตคลองเตย (`?area=1033`) · ศูนย์การค้า Summer Hill (preset `eye`, อาคารที่เน้น) · กลับ “ประเทศไทย” จาก breadcrumb
- **แบรนด์ Jetts:** บัตรแบรนด์ เปิดตามแหล่ง 64 · ประกาศเปิด 2 · บริษัทหนึ่งบรรทัดต่อบริษัท ผู้ลงทุน 2 รายพร้อมลิงก์หลักฐาน และหมายเหตุ “ยังไม่ได้ตรวจกับทะเบียนนิติบุคคล” · ข้อค้นพบ 19% เขตปทุมวัน (5/27, อีก 1 ระบุแค่จังหวัด) · นอกกรุงเทพมหานคร “2 สาขา เท่ากัน 5 พื้นที่” ตามกติกาค่าเท่ากัน
- **ทั้งประเทศ (`?areas=all`):** กรอบจังหวัด 5 ระดับ 1–4 · 5–9 · 10–19 · 20–49 · 50–186 และ 0 · 352 สาขา 122 แบรนด์ 71 เขต/อำเภอ 23 จังหวัด
- **กราฟ:** จำนวนสาขา (20 จาก 71 เขต/อำเภอ, บอก 100 สาขาที่ไม่อยู่ในกราฟ) · รูปแบบ (12 × 9, ช่องศูนย์มีเส้นขอบ) · แบรนด์ (20 จาก 122, สีและรูปทรงตามรูปแบบ)
- **ตาราง:** 1–25 / 352 · แถวที่ไม่มีเขตแสดง “ไม่ระบุ” และ “—” ไม่เป็นศูนย์ · พิกัดเฉพาะแถวที่มีจุด
- **ธีมสว่าง:** สี `count` ชุดเดียวกับธีมมืด · ฉากแรกมีมวลอาคาร 3 มิติ
- **390 px (iframe same-origin, ภายใน 386×831):** ธีมสว่างและมืด · ไม่มี horizontal overflow · sheet “ข้อมูล” เปิดและ “กลับไปแผนที่” ได้ · การ์ดข้อค้นพบย่อและ legend · เลือกเขตจากป้ายได้

ข้อสังเกต (ไม่ได้แก้ในรุ่นนี้ ให้เจ้าของตัดสิน):

1. **390 px ยังไม่เห็นอาคาร 3 มิติในภาพแรก:** fit 3 เขตได้ zoom 10.9 (เลือกเขตวัฒนา 11.5) ต่ำกว่า minzoom ของมวลอาคารในโฟกัส (12) จึงเห็นแผนที่เอียงที่ยังไม่มีอาคารจนกว่าจะซูมเข้า — Luxury Brands บนเว็บจริงเป็นแบบเดียวกัน (zoom 11.9 ต่ำกว่า 13) · ทางเลือก: ลด minzoom บนจอแคบ (ต้องตรวจความลื่นบนเครื่องจริง) หรือ fit เขตแรกบนจอแคบ
2. **มุมมองประเทศ:** แผนที่แสดงกรอบจังหวัด แต่กราฟจำนวนสาขาใช้ระดับของเขต/อำเภอ คำว่า “สีเดียวกับแผนที่” หมายถึงชั้นเขต/อำเภอ (ถ้อยคำเดียวกับเดโมพี่น้อง)
3. **ปุ่มซูมและเข็มทิศ** ของ MapLibre ยังเป็นพื้นขาวในธีมมืด (เหมือนเดโมพี่น้อง) — ยังไม่ได้ผูกกับ token foundation ของ LDS

## รุ่น 0.6.0 — โลโก้ศูนย์จากเดโมอื่นของ CityMETER (`20261124-r1`) — local

- ตามคำขอของเจ้าของ 24 พ.ย. 2569 (ถามที่ CityMETER · Shopping Center) · เจ้าของอนุมัติให้ทำต่อในวันเดียวกัน
- `python3 -I scripts/attach-family-venue-logos.py --family <checkouts> --checked-on 2026-11-24`: 128 ศูนย์ · มีโลโก้ของตัวเอง 57 · เติม 14 (Camera Shops) · ชนกัน 0 · บทบาทไม่ตรง 0 · ไม่มีในคลัง 57 · 8 ไฟล์ใน `assets/venue-logos-family/`
- `npm test` 141 / 141 (ใหม่ `tests/venue-logo-links.test.js` 4 ข้อ)
- Headless Chrome บนเซิร์ฟเวอร์ในเครื่อง (`?venue=SC-001360`): ซีคอนสแควร์ ศรีนครินทร์ แสดงโลโก้ `assets/venue-logos-family/5e4716d582687257c83f.svg` หน้าชื่อทั้ง 1,440 px ธีมมืด และ 390 px ธีมสว่าง · บล็อก `data/venue-logo-links.json`: ประกาศ “โลโก้ศูนย์จากชุดข้อมูลอื่น — ศูนย์ที่โลโก้มาจากชุดข้อมูลอื่นแสดงชื่ออย่างเดียว” และแสดงชื่ออย่างเดียว
