다음 Soft 2.5D Tactile Pastel SVG 디자인 시스템 규칙을 100% 준수하여 [모듈명 / 예: 법인카드 관리] 모듈의 SVG 아이콘을 제작해줘.

[규칙]
1. 크기 및 뷰박스: width="48" height="48" viewBox="0 0 48 48" fill="none"
2. 모든 <defs> ID에는 "[모듈ID]-" 접두사를 붙일 것 (예: [모듈ID]-bg, [모듈ID]-main, [모듈ID]-shadow).
3. 배경 스쿼클 타일:
   - <rect x="1" y="1" width="46" height="46" rx="13" fill="url(#[모듈ID]-bg)" stroke="[border]" stroke-opacity="0.45" stroke-width="1"/>
4. Soft 2.5D 입체 스타일 (얇은 선 아이콘 금지):
   - 말랑하고 둥근 솔리드 도형과 화이트 페이퍼(#FFFFFF -> bg1) 레이어링을 사용할 것
   - 메인 오브젝트 그룹에 feDropShadow(dx="0" dy="1.8" stdDeviation="1.4" flood-opacity="0.2") 적용
   - 우하단(cx="33.5" cy="33.5" r="7")에 흰색 테두리(stroke="#FFFFFF" stroke-width="1.6")가 있는 원형 서브 뱃지를 겹쳐 배치
5. 컬러 팔레트 ([그룹명] 기준):
   - bg1: [값], bg2: [값], border: [값], main1: [값], main2: [값], badge1: [값], badge2: [값]
6. 출력 형식: 바로 저장해서 쓸 수 있는 순수 SVG 코드만 출력