(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  // 120 Nhân vật Kinh Thánh (75 Cựu Ước & 45 Tân Ước) — đã đối chiếu chuẩn bản Truyền thống 1925
  // Mỗi nhân vật có 3 gợi ý theo độ khó giảm dần:
  //   clues[0]: Gợi ý 1 (Khó — đoán trúng được ×3 Xu)
  //   clues[1]: Gợi ý 2 (Vừa — đoán trúng được ×2 Xu)
  //   clues[2]: Gợi ý 3 (Dễ — đoán trúng được ×1 Xu)
  const BIBLE_CHARACTERS = [
    {
      id: 'ch01',
      name: 'Ê-li',
      testament: 'Cựu Ước',
      role: 'Tiên tri lớn tại Y-sơ-ra-ên',
      ref: '1 Các Vua 17–19; 2 Các Vua 2',
      clues: [
        'Từng trốn chạy vào đồng vắng, kiệt sức nằm ngủ dưới gốc cây giếng giêng và được thiên sứ đem bánh nướng trên than cùng bình nước đến cho ăn.',
        'Cầu nguyện xin lửa từ trời giáng xuống thiêu rụi của lễ trước mặt 450 tiên tri Ba-anh trên núi Cạt-mên.',
        'Không trải qua sự chết: sau khi xe lửa và ngựa lửa phân rẽ ông khỏi người học trò kế vị, ông được cất thẳng lên trời trong cơn gió lốc.'
      ]
    },
    {
      id: 'ch02',
      name: 'Nô-ê',
      testament: 'Cựu Ước',
      role: 'Người công bình trước cơn nước lụt',
      ref: 'Sáng-thế Ký 6–9',
      clues: [
        'Sau khi bước ra khỏi nơi trú ẩn, ông lập bàn thờ đầu tiên trên đất mới và trồng một vườn nho.',
        'Thả một con quạ rồi ba lần thả chim bồ câu để kiểm tra xem nước trên mặt đất đã rút khô hay chưa.',
        'Vâng lời Đức Chúa Trời đóng chiếc tàu lớn bằng gỗ gô-phe cứu gia đình mình và các loài vật qua trận Đại Hồng Thủy.'
      ]
    },
    {
      id: 'ch03',
      name: 'Áp-ra-ham',
      testament: 'Cựu Ước',
      role: 'Tổ phụ của đức tin',
      ref: 'Sáng-thế Ký 12–22',
      clues: [
        'Từng dâng một phần mười chiến lợi phẩm cho Mên-chi-xê-đéc, vua Sa-lem và thầy tế lễ của Đức Chúa Trời Chí Cao.',
        'Rời bỏ quê hương U-rơ thuộc xứ Canh-đê đi đến nơi mình chưa biết, tin lời hứa dòng dõi đông như sao trên trời.',
        'Sẵn sàng vâng lời dâng con trai độc sanh Y-sác trên núi Mô-ri-a và thấy Đức Chúa Trời sắm sẵn chiên đực thay thế.'
      ]
    },
    {
      id: 'ch04',
      name: 'Giô-sép (Con Gia-cốp)',
      testament: 'Cựu Ước',
      role: 'Tể tướng xứ Ê-díp-tô',
      ref: 'Sáng-thế Ký 37–50',
      clues: [
        'Hai năm trời bị quên lãng trong ngục tối dù đã giải đúng chiêm bao cho quan tửu chánh của vua Pha-ra-ôn.',
        'Bị chính các anh ruột ganh ghét vì chiếc áo dài có nhiều sắc và bị bán cho dân Ích-ma-ên với giá 20 miếng bạc.',
        'Giải chiêm bao bảy năm được mùa, bảy năm đói kém rồi trở thành tể tướng quyền lực thứ hai tại Ê-díp-tô.'
      ]
    },
    {
      id: 'ch05',
      name: 'Môi-se',
      testament: 'Cựu Ước',
      role: 'Nhà lãnh đạo & người ban luật pháp',
      ref: 'Xuất Ê-díp-tô Ký 2–20; Công-vụ Các Sứ-đồ 7:30',
      clues: [
        'Từng chăn chiên suốt 40 năm tại đồng vắng Ma-đi-an cho cha vợ là Giê-trô trước khi nhận sứ mạng lớn.',
        'Gặp Đức Chúa Trời phán từ giữa bụi gai cháy mà không bị thiêu tàn trên núi Hô-rếp.',
        'Giơ gậy rẽ nước Biển Đỏ dẫn dân Y-sơ-ra-ên ra khỏi Ê-díp-tô và nhận hai bảng Mười Điều Răn trên núi Si-na-i.'
      ]
    },
    {
      id: 'ch06',
      name: 'Giô-suê',
      testament: 'Cựu Ước',
      role: 'Vị tướng kế vị Môi-se',
      ref: 'Dân-số Ký 13–14; Giô-suê 1–24',
      clues: [
        'Cùng với Ca-lép là hai trong mười hai thám tử duy nhất đem báo cáo đầy đức tin về xứ Ca-na-an.',
        'Từng cầu nguyện xin mặt trời dừng lại tại Ga-ba-ôn và mặt trăng ngừng trên trũng A-gia-lôn giữa trận chiến.',
        'Dẫn dân Y-sơ-ra-ên đi quanh thành Giê-ri-cô bảy ngày khiến tường thành sụp đổ, và tuyên bố: “Ta và nhà ta sẽ phục sự Đức Giê-hô-va”.'
      ]
    },
    {
      id: 'ch07',
      name: 'Ghê-đê-ôn',
      testament: 'Cựu Ước',
      role: 'Quan xét dũng cảm của Y-sơ-ra-ên',
      ref: 'Các Quan Xét 6–7',
      clues: [
        'Khi thiên sứ hiện ra gọi là “Hỡi người dõng sĩ!”, ông đang lén đập lúa mạch trong bàn ép để giấu khỏi dân Ma-đi-an.',
        'Xin Chúa làm dấu lạ hai đêm liền với một lốt chiên: đêm thứ nhất lốt chiên ướt đất khô, đêm sau lốt chiên khô đất ướt.',
        'Dẫn đội quân chỉ còn đúng 300 người cầm kèn và bình có đuốc đánh tan đạo quân Ma-đi-an đông như cào cào.'
      ]
    },
    {
      id: 'ch08',
      name: 'Sam-sôn',
      testament: 'Cựu Ước',
      role: 'Quan xét có sức mạnh phi thường',
      ref: 'Các Quan Xét 13–16',
      clues: [
        'Đưa ra câu đố nổi tiếng trong tiệc cưới: “Của ăn từ giống ăn mà ra; vật ngọt từ giống mạnh mà ra” sau khi thấy mật ong trong xác sư tử.',
        'Dùng một cái hàm lừa con mới tinh đánh bại một ngàn quân Phi-li-tin tại Ra-mát-Lê-chi.',
        'Bị Đa-li-la dụ dỗ tiết lộ bí mật sức mạnh nằm ở bảy mé tóc chưa từng cạo của người Na-xi-rê.'
      ]
    },
    {
      id: 'ch09',
      name: 'Ru-tơ',
      testament: 'Cựu Ước',
      role: 'Người phụ nữ Mô-áp chung thủy',
      ref: 'Ru-tơ 1–4; Ma-thi-ơ 1:5',
      clues: [
        'Đi mót lúa sau lưng các thợ gặt trên cánh đồng của Bô-ô tại Bết-lê-hem để nuôi mẹ chồng góa bụa.',
        'Là bà cố của vua Đa-vít và được ghi tên trong gia phả của Đức Chúa Giê-xu Christ.',
        'Nói với mẹ chồng Na-ô-mi câu bất hủ: “Dân sự của mẹ, tức là dân sự của tôi; Đức Chúa Trời của mẹ, tức là Đức Chúa Trời của tôi”.'
      ]
    },
    {
      id: 'ch10',
      name: 'Sa-mu-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri & quan xét cuối cùng',
      ref: '1 Sa-mu-ên 1–16',
      clues: [
        'Mỗi năm mẹ ông là An-ne may một chiếc áo choàng nhỏ mang lên Si-lô thăm ông khi ông hầu việc trong đền tạm.',
        'Ba lần nghe tiếng gọi trong đêm và tưởng là thầy tế lễ Hê-li, đến lần thứ tư đáp: “Xin hãy phán, kẻ tôi tớ Ngài đương nghe!”.',
        'Là vị tiên tri được Chúa sai xức dầu cho hai vị vua đầu tiên của Y-sơ-ra-ên là Sau-lơ và Đa-vít.'
      ]
    },
    {
      id: 'ch11',
      name: 'Đa-vít',
      testament: 'Cựu Ước',
      role: 'Vua thứ hai của Y-sơ-ra-ên & tác giả Thi-thiên',
      ref: '1 Sa-mu-ên 16–18; 24; 26; Thi Thiên 23',
      clues: [
        'Có tình bạn keo sơn sâu đậm với Giô-na-than và hai lần tha mạng cho vua Sau-lơ (một lần trong hang đá Ên-ghê-đi, một lần trong trại quân).',
        'Là người gảy đàn cầm xua tan tà thần và sáng tác phần lớn các bài ca trong sách Thi Thiên, trong đó có Thi Thiên 23.',
        'Từ chàng trai chăn chiên trẻ tuổi dùng trành ném một hòn đá hạ gục người khổng lồ Gô-li-át.'
      ]
    },
    {
      id: 'ch12',
      name: 'Sa-lô-môn',
      testament: 'Cựu Ước',
      role: 'Vị vua khôn ngoan nhất Y-sơ-ra-ên',
      ref: '1 Các Vua 3–10; 1 Sử-ký 28:11–12; Châm Ngôn',
      clues: [
        'Nữ vương xứ Sê-ba lặn lội đường xa đem thuốc thơm, nhiều vàng và ngọc đến thử tài trí ông bằng nhiều câu đố.',
        'Đứng ra xây dựng Đền thờ tráng lệ đầu tiên cho Đức Giê-hô-va tại Giê-ru-sa-lem theo kiểu mẫu vua cha Đa-vít trao lại.',
        'Không xin giàu sang hay sống lâu mà chỉ xin tấm lòng khôn sáng để xét đoán, nổi tiếng với vụ phân xử hai người mẹ tranh một đứa trẻ.'
      ]
    },
    {
      id: 'ch13',
      name: 'Ê-li-sê',
      testament: 'Cựu Ước',
      role: 'Tiên tri kế vị Ê-li',
      ref: '2 Các Vua 2; 5; 6:1–7',
      clues: [
        'Làm phép lạ khiến lưỡi rìu bằng sắt rớt xuống sông Giô-đanh nổi lên trên mặt nước.',
        'Hướng dẫn quan tổng binh Na-a-man xuống tắm bảy lần dưới sông Giô-đanh để được chữa lành bệnh phung.',
        'Cầu xin rằng “nguyền xin thần của thầy cảm động tôi được bội phần” và nhặt lấy áo tơi của tiên tri Ê-li rơi lại.'
      ]
    },
    {
      id: 'ch14',
      name: 'Ê-xơ-tê',
      testament: 'Cựu Ước',
      role: 'Hoàng hậu giải cứu dân Do Thái',
      ref: 'Ê-xơ-tê 2–8',
      clues: [
        'Tên Do Thái ban đầu của nàng là Ha-đa-xa, được anh họ Mạc-đô-chê nhận làm con gái và nuôi dưỡng tại kinh đô Su-sơ.',
        'Kêu gọi toàn dân kiêng ăn cầu nguyện ba ngày đêm trước khi liều mạng bước vào sân trong chầu vua A-suê-ru không được gọi.',
        'Vạch trần âm mưu tàn độc của gian thần Ha-man và cứu sống cả dân tộc Do Thái với lời quyết tâm: “Nếu tôi phải chết thì tôi chết”.'
      ]
    },
    {
      id: 'ch15',
      name: 'Gióp',
      testament: 'Cựu Ước',
      role: 'Tấm gương nhịn nhục giữa hoạn nạn',
      ref: 'Gióp 1–2; 42',
      clues: [
        'Ba người bạn là Ê-li-pha, Binh-đát và Sô-pha đến ngồi im lặng với ông bảy ngày đêm rồi tranh luận dài về nỗi khổ.',
        'Bị mất sạch tài sản, đàn con và mắc ung nhọt khắp thân mình trong cùng một thời gian nhưng vẫn giữ trọn lòng kính sợ Chúa.',
        'Tuyên bố câu nổi tiếng: “Đức Giê-hô-va đã ban cho, Đức Giê-hô-va lại cất đi; đáng ngợi khen danh Đức Giê-hô-va!” và sau được ban phước gấp đôi.'
      ]
    },
    {
      id: 'ch16',
      name: 'Ê-sai',
      testament: 'Cựu Ước',
      role: 'Đại tiên tri về Đấng Mê-si',
      ref: 'Ê-sai 6; 7:14; 9:5; 53',
      clues: [
        'Một sê-ra-phin dùng kiềm gắp than lửa đỏ từ bàn thờ chạm vào môi ông để cất đi tội lỗi trước khi sai đi.',
        'Thấy Chúa ngự trên ngôi rất cao sang và đáp lại lời kêu gọi: “Có tôi đây; xin hãy sai tôi”.',
        'Viết lời tiên tri rất rõ về Đấng Chịu Khổ (chương 53) và Con Trẻ Em-ma-nu-ên sẽ sanh ra cho chúng ta.'
      ]
    },
    {
      id: 'ch17',
      name: 'Giê-rê-mi',
      testament: 'Cựu Ước',
      role: 'Vị tiên tri hay khóc',
      ref: 'Giê-rê-mi 1; 29:11; 38:6; Ca Thương',
      clues: [
        'Từng bị quăng xuống một cái hố không nước chỉ đầy bùn lầy vì rao truyền lời cảnh báo thẳng thắn cho thành Giê-ru-sa-lem.',
        'Khi Chúa kêu gọi, ông thưa rằng mình chỉ là một con trẻ không biết nói, nhưng Chúa đã biết ông từ trước khi tạo nên trong lòng mẹ.',
        'Được mệnh danh là “vị tiên tri hay khóc”, tác giả sách Ca Thương và câu hứa nổi tiếng: “Vì ta biết ý tưởng ta nghĩ đối cùng các ngươi, là ý tưởng bình an, không phải tai họa”.'
      ]
    },
    {
      id: 'ch18',
      name: 'Đa-ni-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri & quan lớn tại Ba-by-lôn',
      ref: 'Đa-ni-ên 1–6',
      clues: [
        'Giải nghĩa bốn chữ huyền bí “Mê-nê, Mê-nê, Tê-ken, U-phác-sin” do bàn tay hiện ra viết trên vách cung điện vua Bên-xát-sa.',
        'Quyết tâm không làm ô uế mình bằng đồ ăn ngon và rượu vua, chỉ xin ăn rau và uống nước lã suốt mười ngày thử nghiệm.',
        'Vẫn mở cửa sổ hướng về Giê-ru-sa-lem cầu nguyện mỗi ngày ba lần nên bị ném vào hang sư tử, nhưng thiên sứ đã bịt miệng sư tử lại.'
      ]
    },
    {
      id: 'ch19',
      name: 'Giô-na',
      testament: 'Cựu Ước',
      role: 'Tiên tri được sai đến thành Ni-ni-ve',
      ref: 'Giô-na 1–4',
      clues: [
        'Từng buồn bực vì một dây dưa mọc lên che nắng trên đầu chỉ sau một đêm rồi bị sâu chích héo rũ lúc hừng đông hôm sau.',
        'Lên tàu đi Ta-rê-si để trốn tránh sứ mạng rao giảng sự ăn năn cho thành phố lớn Ni-ni-ve.',
        'Bị ném xuống biển giữa cơn bão dữ, nằm trong bụng cá lớn ba ngày ba đêm rồi cầu nguyện và được nhả lên bờ.'
      ]
    },
    {
      id: 'ch20',
      name: 'Giăng Báp-tít',
      testament: 'Tân Ước',
      role: 'Người dọn đường cho Chúa Giê-xu',
      ref: 'Ma-thi-ơ 3; Lu-ca 1; Giăng 1; 3:30',
      clues: [
        'Là con trai của thầy tế lễ Xa-cha-ri và bà Ê-li-sa-bét, mặc áo lông lạc đà và ăn châu chấu cùng mật ong rừng.',
        'Tuyên bố với tấm lòng khiêm nhường: “Ngài phải dấy lên, ta phải hạ xuống” và chỉ vào Chúa Giê-xu gọi là “Chiên Con của Đức Chúa Trời”.',
        'Rao giảng phép báp-têm ăn năn tại sông Giô-đanh và chính tay làm phép báp-têm cho Đức Chúa Giê-xu.'
      ]
    },
    {
      id: 'ch21',
      name: 'Ma-ri (Mẹ Chúa Giê-xu)',
      testament: 'Tân Ước',
      role: 'Người nữ được ơn trước mặt Chúa',
      ref: 'Lu-ca 1–2; Giăng 2',
      clues: [
        'Cất lên bài ca ngợi khen “Linh hồn tôi ngợi khen Chúa” khi đến thăm người chị họ Ê-li-sa-bét ở miền núi Giu-đê.',
        'Tại tiệc cưới Ca-na, bà dặn những kẻ hầu bàn: “Người biểu chi, hãy vâng theo cả” trước phép lạ hóa nước thành rượu đầu tiên.',
        'Được thiên sứ Gáp-ri-ên báo tin tại Na-xa-rét và đáp: “Tôi đây là tôi tớ Chúa; xin sự ấy xảy ra cho tôi như lời người truyền!”.'
      ]
    },
    {
      id: 'ch22',
      name: 'Phi-e-rơ',
      testament: 'Tân Ước',
      role: 'Sứ đồ nhiệt thành của Chúa Giê-xu',
      ref: 'Ma-thi-ơ 4:18; 14; 26; Giăng 21; Công-vụ Các Sứ-đồ 2',
      clues: [
        'Tên cũ là Si-môn, làm nghề đánh cá tại biển Ga-li-lê cùng em trai là Anh-rê trước khi bỏ lưới đi theo Chúa.',
        'Bước xuống thuyền đi trên mặt sóng hướng về phía Chúa Giê-xu nhưng suýt chìm khi nhìn thấy gió lớn và sợ hãi.',
        'Từng chối Chúa ba lần trước khi gà gáy, sau được Chúa phục hồi và giảng bài giảng ngày Lễ Ngũ Tuần khiến 3.000 người tin nhận.'
      ]
    },
    {
      id: 'ch23',
      name: 'Phao-lô',
      testament: 'Tân Ước',
      role: 'Sứ đồ cho dân ngoại',
      ref: 'Công-vụ Các Sứ-đồ 9; 13–21; 18:3; 22:3; 2 Ti-mô-thê 4',
      clues: [
        'Xuất thân từ thành Tạt-sơ, học luật dưới chân thầy Ga-ma-li-ên và tự làm nghề may trại để sinh sống khi đi truyền giáo.',
        'Tên cũ là Sau-lơ; trên đường đi Đa-mách bắt bớ Hội Thánh, ông thấy ánh sáng chói lòa từ trời và bị mù mắt ba ngày.',
        'Thực hiện ba hành trình truyền giáo lớn và viết phần lớn các thư tín Tân Ước như Rô-ma, Cô-rinh-tô, Phi-líp, Ê-phê-sô.'
      ]
    },
    {
      id: 'ch24',
      name: 'Ma-thi-ơ',
      testament: 'Tân Ước',
      role: 'Sứ đồ & tác giả sách Phúc Âm thứ nhất',
      ref: 'Ma-thi-ơ 9:9; Mác 2:14; Lu-ca 5:27–29',
      clues: [
        'Còn được gọi là Lê-vi, con của A-phê; ngay sau khi theo Chúa, ông mở tiệc lớn tại nhà mời nhiều đồng nghiệp đến gặp Chúa.',
        'Tác phẩm của ông trích dẫn Cựu Ước rất nhiều lần để chứng minh Chúa Giê-xu là Vua Mê-si đã được hứa trước.',
        'Đang ngồi tại sở thâu thuế thì nghe Chúa Giê-xu phán “Hãy theo Ta”, liền bỏ mọi sự đứng dậy đi theo Ngài.'
      ]
    },
    {
      id: 'ch25',
      name: 'Lu-ca',
      testament: 'Tân Ước',
      role: 'Thầy thuốc & sử gia của Hội Thánh đầu tiên',
      ref: 'Cô-lô-se 4:14; 2 Ti-mô-thê 4:11; Lu-ca 1:1–4; Công-vụ Các Sứ-đồ 1:1',
      clues: [
        'Là người bạn đồng hành trung tín, ở lại bên sứ đồ Phao-lô cho đến những ngày cuối cùng trong tù tại Rô-ma.',
        'Được sứ đồ Phao-lô gọi trìu mến là “thầy thuốc yêu dấu”, người ngoại duy nhất góp bút viết Kinh Thánh Tân Ước.',
        'Tác giả của hai cuốn sách nối tiếp nhau gửi cho ông Thê-ô-phi-lơ: Tin Lành thứ ba và sách Công-vụ các Sứ đồ.'
      ]
    },
    {
      id: 'ch26',
      name: 'Giăng (Sứ đồ)',
      testament: 'Tân Ước',
      role: 'Môn đồ Chúa yêu',
      ref: 'Mác 3:17; Giăng 19:26–27; 21; Khải-huyền 1:9',
      clues: [
        'Cùng anh trai là Gia-cơ được Chúa Giê-xu đặt biệt danh là “Bô-a-nẹt”, nghĩa là con trai của sấm sét.',
        'Đứng dưới chân thập tự giá và được Chúa Giê-xu trao phó chăm sóc bà Ma-ri như mẹ ruột mình.',
        'Tự xưng là “môn đồ Chúa yêu”, viết sách Tin Lành thứ tư, ba thư tín và nhận khải tượng viết sách Khải-huyền tại đảo Bát-mô.'
      ]
    },
    {
      id: 'ch27',
      name: 'Ê-tiên',
      testament: 'Tân Ước',
      role: 'Người tuẫn đạo đầu tiên của Hội Thánh',
      ref: 'Công-vụ Các Sứ-đồ 6–7',
      clues: [
        'Là một trong bảy chấp sự đầu tiên đầy dẫy Đức Thánh Linh và sự khôn ngoan được chọn để lo việc phân phát bàn ăn.',
        'Khi đứng trước Tòa Công luận biện hộ cho đức tin, mọi người thấy mặt ông sáng rực như mặt thiên sứ.',
        'Là tín đồ tuẫn đạo đầu tiên bị ném đá đến chết, nhưng vẫn quỳ xuống cầu nguyện xin Chúa đừng đổ tội ấy cho họ.'
      ]
    },
    {
      id: 'ch28',
      name: 'Xa-chê',
      testament: 'Tân Ước',
      role: 'Người trưởng thâu thuế tại Giê-ri-cô',
      ref: 'Lu-ca 19:1–10',
      clues: [
        'Sau cuộc gặp gỡ đổi đời, ông hứa đem phân nửa gia tài cho kẻ nghèo và đền gấp tư nếu từng làm thiệt hại ai.',
        'Là người giàu có đứng đầu những kẻ thâu thuế ở thành Giê-ri-cô nhưng có vóc dáng rất thấp bé.',
        'Chạy trước trèo lên cây sung để nhìn thấy Chúa Giê-xu đi qua, và được Chúa gọi đích danh xuống để vào nhà ông ở trọ.'
      ]
    },
    {
      id: 'ch29',
      name: 'Ti-mô-thê',
      testament: 'Tân Ước',
      role: 'Mục sư trẻ, con thật trong đức tin của Phao-lô',
      ref: 'Công-vụ Các Sứ-đồ 16:1–3; 1 Ti-mô-thê 4:12; 5:23; 2 Ti-mô-thê 1:5',
      clues: [
        'Được nuôi dưỡng đức tin thành thật từ thuở thơ ấu nhờ bà Lô-ít và mẹ là Ơ-nít.',
        'Sứ đồ Phao-lô từng dặn ông uống một ít rượu vì cớ tì vị và hay khó ở, đồng thời nhắc giữ gìn ân tứ Chúa ban.',
        'Là người học trò trẻ được Phao-lô gửi hai lá thư mục vụ kèm câu khích lệ nổi tiếng: “Chớ để người ta khinh con vì trẻ tuổi”.'
      ]
    },
    {
      id: 'ch30',
      name: 'Ni-cô-đem',
      testament: 'Tân Ước',
      role: 'Người Pha-ri-si & thành viên Tòa Công luận',
      ref: 'Giăng 3; 7:50; 19:39',
      clues: [
        'Cùng với Giô-sép người A-ri-ma-thê đem độ một trăm cân một dược hòa với lư hội đến liệm xác Chúa Giê-xu.',
        'Là giáo sư lớn của dân Y-sơ-ra-ên nhưng từng thắc mắc: “Người đã già thì sanh lại làm sao được?”.',
        'Ban đêm đến gặp Chúa Giê-xu và được nghe trực tiếp lời dạy nổi tiếng về “sanh lại” cùng câu Giăng 3:16.'
      ]
    },
    {
      id: 'ch31',
      name: 'Y-sác',
      testament: 'Cựu Ước',
      role: 'Con trai của lời hứa',
      ref: 'Sáng-thế Ký 21–26',
      clues: [
        'Kiên nhẫn đào lại nhiều cái giếng bị quân Phi-li-tin lấp và tránh tranh chấp cho đến khi gặp giếng Rê-hô-bốt rộng rãi.',
        'Đầy tớ của cha ông đi xa đến Mê-sô-bô-ta-mi cầu nguyện bên giếng nước để tìm vợ cho ông là bà Rê-bê-ca.',
        'Tên ông có nghĩa là “tiếng cười”, được sanh ra khi cha mẹ đã rất cao tuổi và từng cùng cha vác củi lên núi Mô-ri-a.'
      ]
    },
    {
      id: 'ch32',
      name: 'Gia-cốp',
      testament: 'Cựu Ước',
      role: 'Tổ phụ của 12 chi phái Y-sơ-ra-ên',
      ref: 'Sáng-thế Ký 27–32; Ô-sê 12:4',
      clues: [
        'Làm việc cần mẫn suốt mười bốn năm cho cậu La-ban để cưới được người mình yêu là Ra-chên.',
        'Nằm gối đầu trên hòn đá tại Bê-tên và chiêm bao thấy cái thang bắc từ đất đến trời có thiên sứ lên xuống.',
        'Vật lộn với Thiên Sứ suốt đêm bên khe Gia-bốc cho đến hừng đông rồi được đổi tên thành Y-sơ-ra-ên.'
      ]
    },
    {
      id: 'ch33',
      name: 'A-rôn',
      testament: 'Cựu Ước',
      role: 'Thầy tế lễ thượng phẩm đầu tiên',
      ref: 'Xuất Ê-díp-tô Ký 4; 17:12; 28; Dân-số Ký 17',
      clues: [
        'Cây gậy có khắc tên ông đặt trong Trại bảng chứng qua một đêm đã nứt mụt, trổ hoa và kết trái hạnh nhơn chín.',
        'Cùng với Hu-rơ đỡ hai cánh tay của Môi-se giơ cao trên đỉnh đồi để dân Y-sơ-ra-ên chiến thắng quân A-ma-léc.',
        'Là anh ruột có tài ăn nói của Môi-se và trở thành thầy tế lễ thượng phẩm đầu tiên của dân Y-sơ-ra-ên.'
      ]
    },
    {
      id: 'ch34',
      name: 'Ca-lép',
      testament: 'Cựu Ước',
      role: 'Chiến sĩ già dặn đầy đức tin',
      ref: 'Dân-số Ký 13–14; Giô-suê 14',
      clues: [
        'Dù đã 85 tuổi, ông vẫn mạnh mẽ nói rằng sức lực mình còn y nguyên như ngày 40 tuổi để ra trận.',
        'Cầu xin Giô-suê ban cho mình vùng núi Hếp-rôn nơi có những người khổng lồ A-nác để chinh phục.',
        'Cùng với Giô-suê là hai thám tử duy nhất trọn lòng theo Đức Giê-hô-va và được phép bước vào Đất Hứa.'
      ]
    },
    {
      id: 'ch35',
      name: 'Đê-bô-ra',
      testament: 'Cựu Ước',
      role: 'Nữ tiên tri & quan xét của Y-sơ-ra-ên',
      ref: 'Các Quan Xét 4–5',
      clues: [
        'Thường ngồi dưới gốc cây chà là giữa Ra-ma và Bê-tên để xét xử công bình cho dân sự tìm đến.',
        'Sáng tác một trong những bài ca chiến thắng cổ xưa và hùng tráng nhất trong Kinh Thánh.',
        'Là nữ quan xét duy nhất của Y-sơ-ra-ên, cùng tướng Ba-rác dẫn dân đánh bại 900 cỗ xe sắt của Si-sê-ra.'
      ]
    },
    {
      id: 'ch36',
      name: 'Na-ô-mi',
      testament: 'Cựu Ước',
      role: 'Người mẹ chồng đầy lòng nhân hậu',
      ref: 'Ru-tơ 1–4',
      clues: [
        'Khi trở về quê cũ Bết-lê-hem sau chuỗi ngày mất mát, bà bảo mọi người đừng gọi tên cũ mà hãy gọi bà là Ma-ra (cay đắng).',
        'Khuyên nhủ hai nàng dâu trẻ trở về nhà cha mẹ ruột để tìm hạnh phúc mới sau khi chồng và hai con trai bà qua đời.',
        'Được nàng dâu người Mô-áp là Ru-tơ hết lòng gắn bó chăm sóc và sau này ẵm cháu nội Ô-bết trong niềm vui lớn.'
      ]
    },
    {
      id: 'ch37',
      name: 'Giô-na-than',
      testament: 'Cựu Ước',
      role: 'Hoàng tử trung nghĩa & bạn tri kỷ của Đa-vít',
      ref: '1 Sa-mu-ên 14; 18; 20',
      clues: [
        'Chỉ cùng kẻ vác binh khí trèo vách đá đánh đồn quân Phi-li-tin với đức tin: “Đức Giê-hô-va khiến cho số ít người được thắng cũng như số đông người vậy”.',
        'Bắn ba mũi tên về phía hòn đá Ê-xe làm mật hiệu báo tin nguy hiểm giúp bạn thân kịp chạy trốn khỏi vua cha.',
        'Là con trai trưởng của vua Sau-lơ, cởi áo choàng và gươm mình trao cho Đa-vít kết giao tình bạn mẫu mực nhất Kinh Thánh.'
      ]
    },
    {
      id: 'ch38',
      name: 'Nê-hê-mi',
      testament: 'Cựu Ước',
      role: 'Quan tổng đốc xây lại tường thành',
      ref: 'Nê-hê-mi 1–6',
      clues: [
        'Giữ chức quan tửu chánh hầu rượu trước mặt vua Ạt-ta-xét-xe tại cung điện Su-sơ.',
        'Bố trí những kẻ xây sửa vách thành một tay làm công việc, một tay cầm binh khí để phòng thủ trước sự phá rối của San-ba-lát.',
        'Kêu gọi dân sự đồng lòng xây dựng lại trọn vẹn tường thành Giê-ru-sa-lem hoang tàn chỉ trong đúng 52 ngày.'
      ]
    },
    {
      id: 'ch39',
      name: 'E-xơ-ra',
      testament: 'Cựu Ước',
      role: 'Thầy thông giáo & thầy tế lễ thông thạo Luật pháp',
      ref: 'Ê-xơ-ra 7:10; Nê-hê-mi 8',
      clues: [
        'Định chí tra xét luật pháp của Đức Giê-hô-va, làm theo và dạy các luật lệ ấy cho dân Y-sơ-ra-ên.',
        'Đứng trên bục gỗ đọc rõ ràng sách Luật pháp từ sáng sớm đến trưa khiến toàn dân cảm động rơi lệ ăn năn.',
        'Dẫn đoàn người lưu đày đợt hai từ Ba-by-lôn trở về Giê-ru-sa-lem để phục hưng đời sống thờ phượng.'
      ]
    },
    {
      id: 'ch40',
      name: 'Ha-ba-cúc',
      testament: 'Cựu Ước',
      role: 'Tiên tri của niềm vui giữa thử thách',
      ref: 'Ha-ba-cúc 1–3',
      clues: [
        'Từng đứng trên chòi canh để lắng nghe xem Đức Giê-hô-va sẽ đáp lời thắc mắc của mình về sự bất công ra sao.',
        'Viết câu nền tảng được Tân Ước trích dẫn nhiều lần: “Người công bình thì sống bởi đức tin mình”.',
        'Cất lên bài ca đức tin tuyệt đẹp: “Vì dầu cây vả sẽ không nứt lộc nữa… Dầu vậy, tôi sẽ vui mừng trong Đức Giê-hô-va”.'
      ]
    },
    {
      id: 'ch41',
      name: 'Ê-xê-chi-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri của những khải tượng kỳ diệu',
      ref: 'Ê-xê-chi-ên 1; 3:17; 37',
      clues: [
        'Nhận lời kêu gọi bên bờ sông Kê-ba tại xứ lưu đày Ba-by-lôn với khải tượng bốn sinh vật và bánh xe đầy mắt.',
        'Được Chúa ví như “người canh giữ cho nhà Y-sơ-ra-ên” có trách nhiệm thổi kèn cảnh báo dân sự.',
        'Thấy khải tượng trũng đầy xương khô bỗng gắn gân, bọc thịt và sống lại thành một đạo quân rất lớn khi ông nói tiên tri.'
      ]
    },
    {
      id: 'ch42',
      name: 'Ma-thê',
      testament: 'Tân Ước',
      role: 'Người chị hiếu khách tại Bê-tha-ni',
      ref: 'Lu-ca 10:38–42; Giăng 11',
      clues: [
        'Khi em trai qua đời được bốn ngày, bà chạy ra đón Chúa Giê-xu và xưng nhận đức tin mạnh mẽ: “Chúa là Đấng Christ, Con Đức Chúa Trời”.',
        'Rước Chúa Giê-xu vào nhà mình tại làng Bê-tha-ni và bận rộn lo lắng chuẩn bị nhiều món ăn đãi khách.',
        'Được Chúa dịu dàng nhắc nhở rằng em gái Ma-ri ngồi nghe lời Chúa đã lựa “phần tốt, là phần không có ai cất lấy được”.'
      ]
    },
    {
      id: 'ch43',
      name: 'Ma-ri Ma-đơ-len',
      testament: 'Tân Ước',
      role: 'Nữ môn đồ trung tín chứng kiến Phục Sinh',
      ref: 'Lu-ca 8:2; Giăng 20:1–18',
      clues: [
        'Từng được Chúa Giê-xu giải cứu khỏi bảy quỷ dữ và từ đó hết lòng đi theo giúp đỡ đoàn môn đồ.',
        'Sáng sớm ngày thứ nhất trong tuần lễ đến mộ Chúa khi trời còn tối và đứng khóc ngoài cửa mộ trống.',
        'Là người đầu tiên gặp Chúa Giê-xu phục sinh, nhận ra Ngài ngay khi Ngài gọi tên mình và chạy đi báo tin cho các sứ đồ.'
      ]
    },
    {
      id: 'ch44',
      name: 'La-xa-rơ',
      testament: 'Tân Ước',
      role: 'Người bạn thân của Chúa tại Bê-tha-ni',
      ref: 'Giăng 11–12',
      clues: [
        'Trong bữa tiệc tại Bê-tha-ni, nhiều người kéo đến không chỉ để gặp Chúa Giê-xu mà còn để tận mắt xem ông ngồi đồng bàn.',
        'Trước mộ phần của ông, Kinh Thánh ghi lại câu ngắn nhất nhưng cảm động nhất: “Đức Chúa Giê-xu khóc”.',
        'Đã nằm trong mộ đá bốn ngày nhưng bước ra sống lại khi nghe tiếng Chúa Giê-xu kêu lớn: “Hãy ra!”.'
      ]
    },
    {
      id: 'ch45',
      name: 'Thô-ma',
      testament: 'Tân Ước',
      role: 'Sứ đồ thẳng thắn tìm kiếm bằng chứng',
      ref: 'Giăng 11:16; 14:5; 20:24–29',
      clues: [
        'Còn được gọi là Đi-đim (nghĩa là sanh đôi), từng can đảm nói với các môn đồ khác: “Chúng ta cũng hãy đi để chết với Ngài”.',
        'Hỏi Chúa câu khiến Chúa phán lời nổi tiếng: “Ta là đường đi, lẽ thật, và sự sống”.',
        'Từng đòi phải thấy dấu đinh nơi tay Chúa mới tin, nhưng khi gặp Chúa phục sinh liền quỳ xuống xưng nhận: “Lạy Chúa tôi và Đức Chúa Trời tôi!”.'
      ]
    },
    {
      id: 'ch46',
      name: 'Ba-na-ba',
      testament: 'Tân Ước',
      role: '“Con trai của sự yên ủi”',
      ref: 'Công-vụ Các Sứ-đồ 4:36; 9:27; 13:2; 15:37–39',
      clues: [
        'Tên thật là Giô-sép, người Lê-vi quê ở đảo Chíp-rơ; ông bán thửa ruộng mình có đem tiền đặt dưới chân các sứ đồ.',
        'Là người duy nhất dám đứng ra bảo lãnh và giới thiệu Sau-lơ (Phao-lô) mới tin Chúa với các sứ đồ đang e ngại tại Giê-ru-sa-lem.',
        'Được các sứ đồ đặt tên nghĩa là “Con trai của sự yên ủi”, cùng Phao-lô đi hành trình truyền giáo thứ nhất và nâng đỡ Mác.'
      ]
    },
    {
      id: 'ch47',
      name: 'Phi-líp (Người truyền giảng)',
      testament: 'Tân Ước',
      role: 'Chấp sự & nhà truyền giảng đầy Thánh Linh',
      ref: 'Công-vụ Các Sứ-đồ 6:5; 8:5–40; 21:8–9',
      clues: [
        'Có bốn con gái đồng trinh đều hay nói tiên tri tại thành Sê-sa-rê.',
        'Xuống thành Sa-ma-ri giảng Tin Lành, làm nhiều phép lạ khiến cả thành tràn ngập niềm vui lớn.',
        'Được thiên sứ dẫn ra đường vắng đi thành Ga-ra, giải nghĩa sách Ê-sai 53 và làm báp-têm ngay cho hoạn quan nước Ê-thi-ô-bi.'
      ]
    },
    {
      id: 'ch48',
      name: 'Si-la',
      testament: 'Tân Ước',
      role: 'Bạn đồng lao kiên trung của Phao-lô',
      ref: 'Công-vụ Các Sứ-đồ 15–16',
      clues: [
        'Là một trong hai người có uy tín được Hội Thánh Giê-ru-sa-lem cử đem bức thư nghị quyết đến An-ti-ốt.',
        'Đồng hành với sứ đồ Phao-lô trong hành trình truyền giáo thứ hai sang tận vùng Ma-xê-đoan (Châu Âu).',
        'Bị đánh đòn và cùm chân trong ngục tối tại Phi-líp nhưng nửa đêm vẫn cùng Phao-lô cầu nguyện, hát ngợi khen Chúa làm rung chuyển cả nhà tù.'
      ]
    },
    {
      id: 'ch49',
      name: 'A-bô-lô',
      testament: 'Tân Ước',
      role: 'Người giảng đạo hùng biện & thông thạo Kinh Thánh',
      ref: 'Công-vụ Các Sứ-đồ 18:24–28; 1 Cô-rinh-tô 3:6',
      clues: [
        'Quê tại thành A-léc-xan-tri, là tay khéo nói và hiểu Kinh Thánh.',
        'Khiêm nhường lắng nghe vợ chồng A-qui-la và Bê-rít-sin giải thích cặn kẽ hơn về đạo Đức Chúa Trời tại Ê-phê-sô.',
        'Được sứ đồ Phao-lô nhắc đến trong câu nổi tiếng: “Tôi đã trồng, người này đã tưới, nhưng Đức Chúa Trời đã làm cho lớn lên”.'
      ]
    },
    {
      id: 'ch50',
      name: 'An-ne',
      testament: 'Cựu Ước',
      role: 'Người mẹ cầu nguyện bằng cả tấm lòng',
      ref: '1 Sa-mu-ên 1–2',
      clues: [
        'Cầu nguyện thầm trong đền tạm Si-lô, chỉ mấp máy môi không ra tiếng khiến thầy tế lễ Hê-li lúc đầu tưởng bà say rượu.',
        'Khấn hứa rằng nếu Đức Chúa Trời ban cho một con trai, bà sẽ dâng trọn đời con ấy hầu việc Chúa.',
        'Là mẹ của tiên tri Sa-mu-ên và tác giả bài ca ngợi khen tuyệt đẹp về quyền năng công bình của Đức Chúa Trời.'
      ]
    },
    {
      id: 'ch51',
      name: 'Hê-nóc',
      testament: 'Cựu Ước',
      role: 'Người đồng đi với Đức Chúa Trời',
      ref: 'Sáng-thế Ký 5:21–24; Hê-bơ-rơ 11:5; Giu-đe 1:14',
      clues: [
        'Sanh con trai là Mê-tu-sê-la năm 65 tuổi và là đời thứ bảy kể từ A-đam được sách Giu-đe trích lời tiên tri.',
        'Sách Hê-bơ-rơ 11 làm chứng rằng trước khi được cất đi, ông đã được chứng nhận là ở đẹp lòng Đức Chúa Trời.',
        'Đồng đi với Đức Chúa Trời suốt 300 năm rồi chẳng còn thấy nữa vì Đức Chúa Trời tiếp rước ông đi không nếm sự chết.'
      ]
    },
    {
      id: 'ch52',
      name: 'Mên-chi-xê-đéc',
      testament: 'Cựu Ước',
      role: 'Vua Sa-lem & Thầy tế lễ của Đấng Chí Cao',
      ref: 'Sáng-thế Ký 14:18–20; Thi Thiên 110:4; Hê-bơ-rơ 7',
      clues: [
        'Sách Hê-bơ-rơ nhắc rằng ông không có cha, không có mẹ, không gia phả, trở thành hình bóng chức tế lễ đời đời của Đấng Christ.',
        'Đem bánh và rượu ra đón tiếp Áp-ram sau chiến thắng đánh bại Kê-đô-la-ô-me và chúc phước cho tổ phụ.',
        'Là vua thành Sa-lem (nghĩa là Vua Bình An) kiêm thầy tế lễ của Đức Chúa Trời Chí Cao, người nhận một phần mười từ Áp-ra-ham.'
      ]
    },
    {
      id: 'ch53',
      name: 'Bết-sa-lê-ên',
      testament: 'Cựu Ước',
      role: 'Nghệ nhân trưởng xây dựng Đền tạm',
      ref: 'Xuất Ê-díp-tô Ký 31:1–6; 35:30',
      clues: [
        'Thuộc chi phái Giu-đa, con của U-ri, cháu của Hu-rơ; được Kinh Thánh ghi nhận là người đầu tiên được “đầy dẫy Thần Đức Chúa Trời” về tài khéo.',
        'Cùng với Ô-hô-li-áp được Môi-se giao trọng trách chế tác đồ vàng, bạc, đồng, chạm ngọc và dệt màn thêu.',
        'Là tổng công trình sư thực hiện Hòm Giao Ước, chân đèn vàng và toàn bộ Đền tạm trong đồng vắng.'
      ]
    },
    {
      id: 'ch54',
      name: 'Mi-ri-am',
      testament: 'Cựu Ước',
      role: 'Nữ tiên tri & chị gái của Môi-se',
      ref: 'Xuất Ê-díp-tô Ký 2; 15:20; Dân-số Ký 12',
      clues: [
        'Từng bị bệnh phung trắng như tuyết suốt bảy ngày ngoài trại quân vì nói nghịch anh em mình, rồi được chữa lành nhờ lời cầu thay.',
        'Đứng xa trông chừng chiếc rương mây đặt giữa đám sậy bên sông Nin và nhanh trí gọi chính mẹ ruột đến làm vú nuôi cho em trai mình.',
        'Cầm trống cơm dẫn đầu các phụ nữ Y-sơ-ra-ên múa hát ngợi khen Đức Giê-hô-va ngay sau khi vượt qua Biển Đỏ.'
      ]
    },
    {
      id: 'ch55',
      name: 'Ra-háp',
      testament: 'Cựu Ước',
      role: 'Người nữ ngoại bang đầy đức tin tại Giê-ri-cô',
      ref: 'Giô-suê 2; 6:22–25; Ma-thi-ơ 1:5; Hê-bơ-rơ 11:31; Gia-cơ 2:25',
      clues: [
        'Lấy những cọng gai rải trên mái nhà để che giấu hai người thám tử khỏi lính tuần tra của vua thành mình.',
        'Được cả sách Hê-bơ-rơ 11 lẫn sách Gia-cơ 2 khen ngợi là tấm gương đức tin đi đôi với việc làm, và có tên trong gia phả Chúa Giê-xu.',
        'Cột sợi chỉ điều ngoài cửa sổ nhà trên tường thành Giê-ri-cô để cả gia đình được cứu sống khi thành sụp đổ.'
      ]
    },
    {
      id: 'ch56',
      name: 'A-bi-ga-in',
      testament: 'Cựu Ước',
      role: 'Người phụ nữ khôn ngoan ngăn cơn thịnh nộ',
      ref: '1 Sa-mu-ên 25',
      clues: [
        'Vội vàng chuẩn bị 200 ổ bánh, hai bầu da rượu nho, năm con chiên nấu chín, 100 bánh nho khô và 200 bánh trái vả khô chở trên lừa đi chặn đường 400 quân sĩ đang nổi giận.',
        'Chồng cũ của bà là Na-banh (nghĩa là kẻ ngu dại) rất giàu có ở Cạt-mên nhưng keo kiệt và xúc phạm sứ giả của Đa-vít.',
        'Nhờ lời nói khôn khéo, khiêm nhường mà ngăn được Đa-vít khỏi tội đổ máu vô cớ, sau khi góa bụa đã trở thành vợ của Đa-vít.'
      ]
    },
    {
      id: 'ch57',
      name: 'Mê-phi-bô-sết',
      testament: 'Cựu Ước',
      role: 'Cháu nội vua Sau-lơ nhận ân điển lạ lùng',
      ref: '2 Sa-mu-ên 4:4; 9:1–13',
      clues: [
        'Năm lên năm tuổi, khi vú nuôi nghe tin dữ vội ẵm chạy trốn thì lỡ làm rơi khiến ông bị què cả hai chân suốt đời.',
        'Sống ẩn dật tại nhà Ma-ki, con trai A-mi-ên, ở Lô-đê-ba cho đến khi được vua sai người tìm về kinh đô.',
        'Là con trai của Giô-na-than, được vua Đa-vít trả lại toàn bộ ruộng đất và cho ngồi ăn đồng bàn với vua trọn đời.'
      ]
    },
    {
      id: 'ch58',
      name: 'Na-than',
      testament: 'Cựu Ước',
      role: 'Tiên tri thẳng thắn trước ngai vua',
      ref: '2 Sa-mu-ên 7; 12:1–14; 1 Các Vua 1',
      clues: [
        'Là người truyền đạt Giao ước Đa-vít về ngôi nước còn đến đời đời và sau này giúp Sa-lô-môn lên ngôi đúng ý vua cha.',
        'Kể câu chuyện ngụ ngôn về một phú hộ có đầy bầy chiên bò nhưng lại cướp con chiên con duy nhất của người hàng xóm nghèo.',
        'Can đảm chỉ thẳng vào mặt vua Đa-vít sau tội lỗi với Bát-sê-ba và tuyên bố: “Vua là người đó!”.'
      ]
    },
    {
      id: 'ch59',
      name: 'Na-a-man',
      testament: 'Cựu Ước',
      role: 'Quan tổng binh xứ Sy-ri được chữa lành',
      ref: '2 Các Vua 5:1–19',
      clues: [
        'Ban đầu nổi giận bỏ về vì chê nước xứ Y-sơ-ra-ên không tốt bằng hai sông A-ba-na và Bạt-ba ở quê hương Đa-mách của mình.',
        'Biết đến Đức Chúa Trời nhờ lời mách bảo chân thành của một bé gái người Y-sơ-ra-ên bị bắt làm tôi tớ cho vợ ông.',
        'Vâng lời tiên tri Ê-li-sê xuống nhúng mình bảy lần dưới sông Giô-đanh và da thịt mắc bệnh phung liền sạch mịn như trẻ thơ.'
      ]
    },
    {
      id: 'ch60',
      name: 'Ê-xê-chia',
      testament: 'Cựu Ước',
      role: 'Vị vua Giu-đa cầu nguyện xoay chuyển thời thế',
      ref: '2 Các Vua 18–20; Ê-sai 36–39',
      clues: [
        'Bẻ gãy con rắn đồng Nê-hu-tan mà Môi-se đã làm vì dân sự đã sa vào tội xông hương thờ lạy nó.',
        'Trải bức thư hăm dọa của vua A-si-ri San-chê-ríp ra trước mặt Đức Giê-hô-va trong Đền thờ và thấy thiên sứ đánh hạ 185.000 quân thù.',
        'Khi lâm bệnh gần chết, ông quay mặt vào vách khóc lóc cầu nguyện nên được Chúa thêm cho 15 năm tuổi thọ cùng dấu lạ bóng mặt trời lùi 10 độ.'
      ]
    },
    {
      id: 'ch61',
      name: 'Giô-si-a',
      testament: 'Cựu Ước',
      role: 'Vị vua thiếu niên cải cách vĩ đại',
      ref: '2 Các Vua 22–23; 2 Sử-ký 34',
      clues: [
        'Lên ngôi vua Giu-đa khi mới 8 tuổi và đến năm 16 tuổi đã hết lòng tìm kiếm Đức Chúa Trời của tổ phụ Đa-vít.',
        'Trong lúc sửa sang Đền thờ, thầy tế lễ Hinh-kia tìm lại được quyển sách Luật pháp thất lạc đem đọc trước mặt ông khiến ông xé áo ăn năn.',
        'Thực hiện cuộc cải cách xóa bỏ thần tượng triệt để nhất và tổ chức Lễ Vượt Qua long trọng chưa từng có từ thời các quan xét.'
      ]
    },
    {
      id: 'ch62',
      name: 'Ba-rúc',
      testament: 'Cựu Ước',
      role: 'Thư ký trung tín của tiên tri Giê-rê-mi',
      ref: 'Giê-rê-mi 36; 45',
      clues: [
        'Được Đức Giê-hô-va phán lời nhắc nhở riêng khi ông mệt mỏi than thở: “Ngươi còn tìm việc lớn cho mình hay sao? Chớ có tìm kiếm”.',
        'Đọc lớn cuộn sách lời tiên tri tại hành lang Đền thờ trước mặt dân chúng rồi bị vua Giê-hô-gia-kim dùng dao cắt đốt từng cột chữ.',
        'Là người thư ký trung thành chép lại lời tiên tri từ miệng Giê-rê-mi — kể cả chép lại cuộn sách thứ hai sau khi cuộn đầu bị thiêu hủy.'
      ]
    },
    {
      id: 'ch63',
      name: 'Ô-sê',
      testament: 'Cựu Ước',
      role: 'Tiên tri của tình yêu trung tín không bỏ cuộc',
      ref: 'Ô-sê 1–3; 6:6',
      clues: [
        'Đặt tên các con mình là Gít-rê-ên, Lô-Ru-ha-ma và Lô-Am-mi như những dấu hiệu tiên tri cho vương quốc Bắc Y-sơ-ra-ên.',
        'Ghi lại lời Chúa phán mà Chúa Giê-xu sau này nhắc lại hai lần: “Vì ta ưa sự nhơn từ và không ưa của lễ”.',
        'Vâng lệnh Chúa cưới Gô-me và thậm chí bỏ 15 miếng bạc cùng một hô-me rưỡi mạch nha để mua vợ mình trở về, làm hình ảnh tình yêu Đức Chúa Trời.'
      ]
    },
    {
      id: 'ch64',
      name: 'A-mốt',
      testament: 'Cựu Ước',
      role: 'Người chăn chiên rao giảng công lý',
      ref: 'A-mốt 1:1; 5:24; 7:14; 8:11',
      clues: [
        'Thẳng thắn đáp lại thầy tế lễ A-ma-xia: “Ta không phải là đấng tiên tri, cũng không phải con đấng tiên tri; nhưng ta là một kẻ chăn, sửa soạn những cây vả rừng”.',
        'Xuất thân từ làng Thê-cô-a xứ Giu-đa nhưng được sai lên Bắc Y-sơ-ra-ên cảnh báo cơn đói khát không phải đói bánh mà là đói nghe lời Chúa.',
        'Tác giả câu Kinh Thánh bất hủ về công bình: “Thà hãy làm cho sự chánh trực chảy xuống như nước, và sự công bình như sông lớn cuồn cuộn”.'
      ]
    },
    {
      id: 'ch65',
      name: 'Mi-chê',
      testament: 'Cựu Ước',
      role: 'Tiên tri báo trước nơi giáng sinh của Đấng Christ',
      ref: 'Mi-chê 1:1; 5:2; 6:8',
      clues: [
        'Quê ở Mô-rê-sết, sống đồng thời với đại tiên tri Ê-sai dưới triều các vua Giô-tham, A-cha và Ê-xê-chia.',
        'Tóm gọn điều Chúa đòi hỏi nơi con người chỉ trong ba ý: “làm sự công bình, ưa sự nhơn từ và bước đi cách khiêm nhường với Đức Chúa Trời ngươi”.',
        'Nói tiên tri chính xác trước 700 năm rằng Đấng Cai Trị Y-sơ-ra-ên sẽ ra từ thành nhỏ Bết-lê-hem Ép-ra-ta.'
      ]
    },
    {
      id: 'ch66',
      name: 'Ma-la-chi',
      testament: 'Cựu Ước',
      role: 'Vị tiên tri cuối cùng của Cựu Ước',
      ref: 'Ma-la-chi 3:10; 4:2–6',
      clues: [
        'Ghi lại cuộc đối thoại thẳng thắn với dân sự về việc dâng sinh tế què quặt và lời hứa “mặt trời công bình sẽ mọc lên cho, trong cánh nó có sự chữa bịnh”.',
        'Khép lại phần Cựu Ước bằng lời tiên tri Chúa sẽ sai tiên tri Ê-li đến để làm lòng cha trở lại cùng con cái.',
        'Tác giả sách cuối cùng của Cựu Ước với lời thách thức nổi tiếng: “Hãy đem hết thảy phần mười vào kho… và lấy điều nầy mà thử Ta”.'
      ]
    },
    {
      id: 'ch67',
      name: 'Sa-ra',
      testament: 'Cựu Ước',
      role: 'Mẹ của các dân tộc',
      ref: 'Sáng-thế Ký 17–21; 23:1; Hê-bơ-rơ 11:11; 1 Phi-e-rơ 3:4–6',
      clues: [
        'Được Đức Chúa Trời đổi tên mới để trở thành mẹ của các dân tộc; được sứ đồ Phi-e-rơ nêu gương về vẻ đẹp dịu dàng, yên lặng bên trong của người phụ nữ kính sợ Chúa.',
        'Từng đứng sau cửa trại cười thầm khi nghe ba vị khách lạ báo tin mình sẽ sanh con trai ở tuổi 90.',
        'Là vợ của tổ phụ Áp-ra-ham và mẹ ruột của Y-sác, người phụ nữ duy nhất trong Kinh Thánh được ghi rõ tuổi thọ lúc qua đời (127 tuổi).'
      ]
    },
    {
      id: 'ch68',
      name: 'Bô-ô',
      testament: 'Cựu Ước',
      role: 'Người chuộc sản nghiệp nhân hậu tại Bết-lê-hem',
      ref: 'Ru-tơ 2–4',
      clues: [
        'Ra lệnh cho các đầy tớ gặt lúa cố ý rút bỏ thêm những gié lúa trên đồng để một cô gái ngoại bang mót được nhiều mà không bị xấu hổ.',
        'Ngồi tại cổng thành Bết-lê-hem cùng mười trưởng lão làm thủ tục trao chiếc giày để chuộc sản nghiệp cách công minh.',
        'Là người họ hàng giàu lòng nhân từ đã cưới nàng Ru-tơ và trở thành ông cố của vua Đa-vít.'
      ]
    },
    {
      id: 'ch69',
      name: 'Sau-lơ (Vua)',
      testament: 'Cựu Ước',
      role: 'Vị vua đầu tiên của Y-sơ-ra-ên',
      ref: '1 Sa-mu-ên 9–15; 31',
      clues: [
        'Thuộc chi phái Bên-gia-min, có vóc dáng cao lớn hơn mọi người từ vai trở lên; lúc đầu đi tìm đàn lừa cái thất lạc của cha rồi gặp tiên tri.',
        'Nghe lời quở trách nghiêm khắc từ Sa-mu-ên: “Sự vâng lời tốt hơn của tế lễ, sự nghe theo tốt hơn mỡ chiên đực”.',
        'Là vị vua đầu tiên của Y-sơ-ra-ên nhưng sau đánh mất sự vâng phục, ghen ghét truy đuổi Đa-vít và tử trận trên núi Ghinh-bô-a.'
      ]
    },
    {
      id: 'ch70',
      name: 'Anh-rê',
      testament: 'Tân Ước',
      role: 'Sứ đồ đầu tiên đưa người khác đến với Chúa',
      ref: 'Giăng 1:40–42; 6:8–9; 12:22',
      clues: [
        'Vốn là môn đồ của Giăng Báp-tít trước khi đi theo Chúa Giê-xu, và sau này là người dẫn mấy người Hy Lạp đến gặp Chúa.',
        'Trong phép lạ hóa bánh cho năm ngàn người, chính ông là người tìm ra cậu bé có năm cái bánh mạch nha và hai con cá.',
        'Là em ruột của Si-môn Phi-e-rơ và người đầu tiên chạy đi tìm anh mình báo tin: “Chúng tôi đã gặp Đấng Mê-si!”.'
      ]
    },
    {
      id: 'ch71',
      name: 'Mác (Giăng Mác)',
      testament: 'Tân Ước',
      role: 'Tác giả sách Tin Lành ngắn gọn & năng động nhất',
      ref: 'Công-vụ Các Sứ-đồ 12:12; 13:13; 15:37–39; Cô-lô-se 4:10; 2 Ti-mô-thê 4:11; 1 Phi-e-rơ 5:13',
      clues: [
        'Nhà mẹ ông là bà Ma-ri tại Giê-ru-sa-lem là nơi Hội Thánh nhóm cầu nguyện cho Phi-e-rơ được thiên sứ giải cứu khỏi tù.',
        'Từng bỏ dở hành trình truyền giáo thứ nhất tại Băm-phi-li khiến Phao-lô không hài lòng, nhưng được anh em chú bác là Ba-na-ba nâng đỡ phục hồi.',
        'Về sau được Phao-lô khen “thật có ích cho ta về sự hầu việc lắm”, được Phi-e-rơ gọi là con, và là tác giả sách Phúc Âm thứ hai.'
      ]
    },
    {
      id: 'ch72',
      name: 'Gia-cơ (Em Chúa)',
      testament: 'Tân Ước',
      role: 'Trụ cột Hội Thánh Giê-ru-sa-lem & tác giả thư Gia-cơ',
      ref: 'Giăng 7:5; Công-vụ Các Sứ-đồ 15:13; 1 Cô-rinh-tô 15:7; Ga-la-ti 1:19; Gia-cơ 1:1; 2:17',
      clues: [
        'Ban đầu không tin khi Chúa Giê-xu còn thi hành chức vụ, nhưng biến đổi hoàn toàn sau khi Đấng Phục Sinh hiện ra riêng cho ông (1 Cô-rinh-tô 15:7).',
        'Chủ tọa Công đồng Giê-ru-sa-lem đầu tiên trong Công-vụ 15 để mở rộng vòng tay đón nhận tín đồ dân ngoại.',
        'Tự xưng khiêm nhường là “tôi tớ của Đức Chúa Trời và của Đức Chúa Jêsus Christ” và viết câu nổi tiếng: “nếu đức tin không sanh ra việc làm, thì tự mình nó chết”.'
      ]
    },
    {
      id: 'ch73',
      name: 'Cọt-nây',
      testament: 'Tân Ước',
      role: 'Đội trưởng La Mã đầu tiên tiếp nhận Tin Lành',
      ref: 'Công-vụ Các Sứ-đồ 10:1–48',
      clues: [
        'Thuộc đội binh Y-ta-li đóng tại thành Sê-sa-rê; lời cầu nguyện và sự bố thí của ông đã lên thấu Đức Chúa Trời.',
        'Nhằm giờ thứ chín (khoảng 3 giờ chiều) thấy thiên sứ hiện ra bảo sai người đến Giốp-bê mời Si-môn Phi-e-rơ đang trọ nhà thợ thuộc da Si-môn.',
        'Là người ngoại bang đầu tiên cùng cả gia đình được đầy dẫy Đức Thánh Linh và nhận báp-têm qua sứ điệp của sứ đồ Phi-e-rơ.'
      ]
    },
    {
      id: 'ch74',
      name: 'Ly-đi',
      testament: 'Tân Ước',
      role: 'Nữ tín đồ đầu tiên tại Châu Âu',
      ref: 'Công-vụ Các Sứ-đồ 16:13–15, 40',
      clues: [
        'Quê ở thành Thi-a-ti-rơ, làm nghề buôn hàng sắc tía và ra bên sông cầu nguyện vào ngày Sa-bát.',
        'Chúa mở lòng bà để chăm chú lắng nghe lời giảng của Phao-lô rồi cả nhà bà lập tức chịu phép báp-têm.',
        'Là người tin Chúa đầu tiên được ghi nhận tại thành Phi-líp (Châu Âu) và mở rộng nhà mình đón tiếp đoàn truyền giáo.'
      ]
    },
    {
      id: 'ch75',
      name: 'A-qui-la',
      testament: 'Tân Ước',
      role: 'Người thợ may trại & giáo sư Kinh Thánh tận tụy',
      ref: 'Công-vụ Các Sứ-đồ 18:2–3, 26; Rô-ma 16:3–4',
      clues: [
        'Người Do Thái sanh tại xứ Bông, phải rời thành Rô-ma sang Cô-rinh-tô sau sắc lệnh của hoàng đế Cơ-lốt.',
        'Cùng vợ liều sự sống mình để cứu sứ đồ Phao-lô và mở Hội Thánh nhóm lại ngay trong chính ngôi nhà của hai vợ chồng.',
        'Cùng nghề may trại với Phao-lô và cùng vợ là Bê-rít-sin hướng dẫn thêm cho nhà giảng đạo A-bô-lô tại Ê-phê-sô.'
      ]
    },
    {
      id: 'ch76',
      name: 'Ô-nê-sim',
      testament: 'Tân Ước',
      role: 'Người nô lệ trốn chạy trở thành anh em yêu dấu',
      ref: 'Phi-lê-môn 1:10–18; Cô-lô-se 4:9',
      clues: [
        'Tên của ông trong tiếng Hy Lạp có nghĩa là “có ích”; trước kia ông từng không ích gì nhưng sau khi tin Chúa lại trở nên rất hữu ích.',
        'Rời bỏ nhà chủ tại Cô-lô-se, gặp sứ đồ Phao-lô trong vòng xiềng xích và được Phao-lô dẫn dắt tin nhận Đấng Christ.',
        'Là nhân vật trung tâm trong bức thư ngắn gửi ông Phi-lê-môn, được Phao-lô xin tiếp nhận lại không còn như nô lệ mà như anh em yêu dấu.'
      ]
    },
    {
      id: 'ch77',
      name: 'Tít (Ti-tơ)',
      testament: 'Tân Ước',
      role: 'Người đồng lao bản lĩnh tại đảo Cơ-rết',
      ref: '2 Cô-rinh-tô 7:6; Ga-la-ti 2:3; Tít 1:4–5',
      clues: [
        'Là người Hy Lạp đi cùng Phao-lô lên Giê-ru-sa-lem nhưng không bị ép chịu phép cắt bì, khẳng định tự do trong ân điển.',
        'Đem tin vui về sự ăn năn của Hội Thánh Cô-rinh-tô đến an ủi tấm lòng đang lo âu của sứ đồ Phao-lô.',
        'Được Phao-lô để lại trên đảo Cơ-rết để sắp đặt công việc Hội Thánh, lập các trưởng lão và nhận một lá thư mục vụ mang tên mình.'
      ]
    },
    {
      id: 'ch78',
      name: 'Ga-ma-li-ên',
      testament: 'Tân Ước',
      role: 'Giáo sư luật pháp uyên bác được cả dân tôn trọng',
      ref: 'Công-vụ Các Sứ-đồ 5:34–39; 22:3',
      clues: [
        'Nhắc lại câu chuyện thất bại của Thêu-đa và Giu-đa người Ga-li-lê trước Tòa Công luận để khuyên đừng hành động nóng vội.',
        'Phát biểu câu khôn ngoan nổi tiếng: “Nếu mưu luận và công cuộc nầy ra bởi người ta, thì sẽ tự hư đi; nhưng nếu bởi Đức Chúa Trời ra, thì các ngươi phá diệt những người đó chẳng nổi”.',
        'Là bậc thầy Pha-ri-si danh tiếng tại Giê-ru-sa-lem, người đã trực tiếp dạy luật pháp cho Sau-lơ thành Tạt-sơ (sứ đồ Phao-lô).'
      ]
    },
    {
      id: 'ch79',
      name: 'Si-mê-ôn (Cụ già)',
      testament: 'Tân Ước',
      role: 'Người công bình mong đợi sự an ủi của Y-sơ-ra-ên',
      ref: 'Lu-ca 2:25–35',
      clues: [
        'Tiên tri với bà Ma-ri rằng một lưỡi gươm sẽ đâm thấu qua lòng bà để tư tưởng trong lòng nhiều người được bày tỏ.',
        'Được Đức Thánh Linh tỏ trước rằng ông sẽ không chết trước khi tận mắt nhìn thấy Đấng Christ của Chúa.',
        'Bước vào Đền thờ đúng lúc Hài Nhi Giê-xu được dâng lên, ẵm Ngài trên tay và cầu nguyện: “Lạy Chúa, bây giờ xin Chúa cho tôi tớ Chúa được qua đời bình an, theo như lời Ngài”.'
      ]
    },
    {
      id: 'ch80',
      name: 'Ba-ti-mê',
      testament: 'Tân Ước',
      role: 'Người mù đầy đức tin bên đường thành Giê-ri-cô',
      ref: 'Mác 10:46–52',
      clues: [
        'Con trai của Ti-mê; dù đám đông rầy bảo nín đi, ông vẫn càng kêu lớn hơn nữa: “Hỡi con vua Đa-vít, xin thương tôi cùng!”.',
        'Vừa nghe tin Chúa Giê-xu gọi mình, ông liền bỏ áo ngoài, bước tới đến cùng Ngài.',
        'Ngồi ăn mày bên đường ra khỏi thành Giê-ri-cô, được Chúa hỏi muốn điều gì liền đáp “Lạy thầy, xin cho tôi được sáng mắt” và được chữa lành ngay lập tức.'
      ]
    },
    {
      id: 'ch81',
      name: 'Ba-la-am',
      testament: 'Cựu Ước',
      role: 'Thầy tiên tri bị con lừa cái ngăn đường',
      ref: 'Dân-số Ký 22–24',
      clues: [
        'Con trai Bê-ô, quê ở Phê-thô gần sông Ơ-phơ-rát; được vua Mô-áp là Ba-lác sai sứ giả mang tiền bói toán đến mời đi rủa sả dân Y-sơ-ra-ên.',
        'Đứng trước ba lần lập bảy bàn thờ nhưng mỗi lần mở miệng đều chỉ thốt ra lời chúc phước và tiên tri về “một ngôi sao hiện ra từ Gia-cốp”.',
        'Đánh con lừa cái mình cưỡi ba lần vì nó tránh Thiên Sứ cầm gươm trần, cho đến khi Đức Giê-hô-va mở miệng con lừa cất tiếng nói với ông.'
      ]
    },
    {
      id: 'ch82',
      name: 'Phi-nê-a',
      testament: 'Cựu Ước',
      role: 'Thầy tế lễ sốt sắng làm dứt tai vạ',
      ref: 'Dân-số Ký 25:7–13; Thi Thiên 106:30',
      clues: [
        'Con trai của Ê-lê-a-sa, cháu nội A-rôn; được Thi Thiên 106 ca ngợi là người đứng lên hành sự công bình và được kể là sự công bình cho đến đời đời.',
        'Nhờ lòng sốt sắng vì Đức Chúa Trời tại Si-tim, ông và dòng dõi được ban “sự giao ước bình yên” và chức tế lễ đời đời.',
        'Cầm một cây giáo đi vào trại đâm kẻ phạm tội thờ Ba-anh-Phê-ô, lập tức làm ngừng cơn dịch lệ đã giết 24.000 người Y-sơ-ra-ên.'
      ]
    },
    {
      id: 'ch83',
      name: 'Ê-hút',
      testament: 'Cựu Ước',
      role: 'Quan xét thuận tay tả giải cứu Y-sơ-ra-ên',
      ref: 'Các Quan Xét 3:15–30',
      clues: [
        'Con trai Ghê-ra thuộc chi phái Bên-gia-min; thổi kèn tại núi Ép-ra-im chiêu tập dân chiếm lấy bến sông Giô-đanh chặn đường quân Mô-áp.',
        'Tự làm một cây gươm hai lưỡi dài một thước đeo giấu bên trong áo nơi háng hữu mà lính canh không phát hiện ra.',
        'Là vị quan xét có tật thuận tay tả, mang lễ cống vào phòng mát và hạ sát vua Éc-lôn xứ Mô-áp giúp xứ được thái bình 80 năm.'
      ]
    },
    {
      id: 'ch84',
      name: 'Giép-thê',
      testament: 'Cựu Ước',
      role: 'Quan xét xứ Ga-la-át & mật ngữ Si-bô-lết',
      ref: 'Các Quan Xét 11–12',
      clues: [
        'Người dõng sĩ xứ Ga-la-át từng bị các anh em đuổi khỏi nhà cha sang ở xứ Tốp, sau được các trưởng lão đến năn nỉ mời về làm tướng.',
        'Dùng phép thử phát âm từ “Si-bô-lết” tại chỗ cạn sông Giô-đanh để nhận diện người Ép-ra-im trong cuộc xung đột chi phái.',
        'Lập lời khấn vội vàng trước trận đánh dân Am-môn sẽ dâng vật đầu tiên ra cửa nhà đón mình, nào ngờ đó lại là cô con gái duy nhất.'
      ]
    },
    {
      id: 'ch85',
      name: 'A-can',
      testament: 'Cựu Ước',
      role: 'Người giấu vật đáng diệt khiến dân thua tại A-hi',
      ref: 'Giô-suê 7:1–26',
      clues: [
        'Thuộc chi phái Giu-đa, con trai Cạt-mi; tội lỗi giấu kín của ông khiến đạo quân Y-sơ-ra-ên bất ngờ thất bại nặng nề trước thành nhỏ A-hi.',
        'Giấu dưới đất giữa trại mình một cái áo choàng Si-nê-a tốt đẹp, hai trăm siếc-lơ bạc và một nén vàng nặng năm mươi siếc-lơ.',
        'Bị rút thăm chỉ đích danh trước toàn dân sau trận Giê-ri-cô và bị xử tại nơi về sau mang tên là trũng A-cô.'
      ]
    },
    {
      id: 'ch86',
      name: 'Ô-bết-Ê-đôm',
      testament: 'Cựu Ước',
      role: 'Người Gát đón Hòm Giao Ước và nhận phước lớn',
      ref: '2 Sa-mu-ên 6:10–12; 1 Sử-ký 13:13–14',
      clues: [
        'Quê ở Gát, về sau cùng các con cháu được bổ nhiệm làm người giữ cửa và gảy đàn cầm phục vụ trong Đền thờ Đức Giê-hô-va.',
        'Khi vua Đa-vít sợ hãi không dám rước Hòm Giao Ước vào thành Đa-vít nữa, Hòm ấy đã được đưa tạm vào nhà ông.',
        'Chứa Hòm Giao Ước trong nhà mình suốt ba tháng và Đức Giê-hô-va ban phước dồi dào cho ông cùng cả gia đình.'
      ]
    },
    {
      id: 'ch87',
      name: 'U-xa',
      testament: 'Cựu Ước',
      role: 'Người đưa tay nắm Hòm Giao Ước tại sân Na-côn',
      ref: '2 Sa-mu-ên 6:3–8',
      clues: [
        'Con trai của A-bi-na-đáp; cùng em là A-hi-giô dẫn chiếc xe mới chở Hòm Giao Ước rời khỏi nhà cha ở trên gò nỗng.',
        'Biến cố xảy ra với ông khiến vua Đa-vít kinh hãi, tạm dừng cuộc rước Hòm vào thành Đa-vít suốt ba tháng.',
        'Khi đi ngang sân đạp lúa của Na-côn thấy bò vấp ngã, ông giơ tay lên nắm Hòm của Đức Chúa Trời nên bị đánh chết ngay tại chỗ.'
      ]
    },
    {
      id: 'ch88',
      name: 'Áp-sa-lôm',
      testament: 'Cựu Ước',
      role: 'Hoàng tử tuấn tú nổi loạn chống vua Đa-vít',
      ref: '2 Sa-mu-ên 14:25–26; 15; 18:9–15',
      clues: [
        'Nổi tiếng khắp Y-sơ-ra-ên vì dung mạo không tì vết; mỗi năm hớt tóc một lần, mái tóc dày của ông cân nặng tới hai trăm siếc-lơ theo cân của vua.',
        'Sáng sớm đứng nơi cổng thành lắng nghe kiện cáo để “trộm lòng người Y-sơ-ra-ên”, rồi dựng cờ phản loạn tại Hếp-rôn.',
        'Khi cưỡi la chạy trốn trong rừng Ép-ra-im, đầu ông vướng vào nhành cây thông lớn bị treo giữa trời đất và bị Giô-áp đâm chết.'
      ]
    },
    {
      id: 'ch89',
      name: 'Giô-áp',
      testament: 'Cựu Ước',
      role: 'Quan tổng binh thiện chiến nhưng đầy toan tính của Đa-vít',
      ref: '2 Sa-mu-ên 2; 11; 18; 1 Các Vua 2:28–34',
      clues: [
        'Con trai bà Xê-ru-gia, anh ruột của A-bi-sai và A-sa-ên; từng ra tay sát hại hai vị tướng khác là Áp-ne và A-ma-sa.',
        'Dẫn đầu quân đội chiếm đồn Si-ôn nhưng cũng là người thực hiện bức thư mật đặt U-ri ở chỗ giao chiến dữ dội nhất.',
        'Cuối đời theo phe A-đô-ni-gia, chạy vào Đền tạm nắm chặt sừng bàn thờ nhưng vẫn bị Bê-na-gia xử tử theo lệnh vua Sa-lô-môn.'
      ]
    },
    {
      id: 'ch90',
      name: 'Mi-chê (Con Yêm-la)',
      testament: 'Cựu Ước',
      role: 'Tiên tri kiên định nói thật giữa 400 tiên tri giả',
      ref: '1 Các Vua 22:8–28',
      clues: [
        'Bị vua A-háp ghét cay ghét đắng vì “chẳng hề nói tiên tri điều lành cho ta, chỉ nói điều dữ mà thôi”.',
        'Thấy khải tượng cả dân Y-sơ-ra-ên tan lạc trên núi như chiên không có người chăn và bị tiên tri giả Sê-đê-kia vả thẳng vào má.',
        'Đơn độc đứng trước hai vua A-háp và Giô-sa-phát, tuyên bố chỉ nói điều Đức Giê-hô-va phán dù bị bỏ ngục ăn bánh khổ nước khổ.'
      ]
    },
    {
      id: 'ch91',
      name: 'Áp-đia (Quan gia tể)',
      testament: 'Cựu Ước',
      role: 'Quan gia tể của vua A-háp âm thầm cứu 100 tiên tri',
      ref: '1 Các Vua 18:3–16',
      clues: [
        'Được Kinh Thánh khen là “rất kính sợ Đức Giê-hô-va từ thuở còn thơ ấu” dù phải làm việc ngay trong triều đình gian ác của vua A-háp.',
        'Đang cùng vua chia hai ngả đi tìm cỏ nuôi ngựa và la giữa nạn hạn hán ba năm thì bất ngờ gặp tiên tri Ê-li giữa đường.',
        'Khi hoàng hậu Giê-sa-bên giết hại các tiên tri, ông đã liều mình giấu 100 tiên tri trong hai hang đá (mỗi hang 50 người) và nuôi họ bằng bánh nước.'
      ]
    },
    {
      id: 'ch92',
      name: 'Ghê-ha-xi',
      testament: 'Cựu Ước',
      role: 'Đầy tớ tham lam của tiên tri Ê-li-sê',
      ref: '2 Các Vua 4:12–31; 5:20–27',
      clues: [
        'Từng được thầy sai cầm cây gậy chạy trước đi đặt trên mặt đứa con trai đã chết của người đàn bà Su-nem.',
        'Bịa chuyện có hai chàng trẻ tuổi thuộc con các tiên tri mới đến để chạy theo xin một ta-lâng bạc và hai bộ áo xống.',
        'Bị tiên tri Ê-li-sê vạch trần lòng tham sau khi lén nhận quà của Na-a-man và lập tức bị tật phung trắng như tuyết.'
      ]
    },
    {
      id: 'ch93',
      name: 'Giô-ách (Vua Giu-đa)',
      testament: 'Cựu Ước',
      role: 'Vị vua 7 tuổi thoát nạn A-tha-li và tu bổ Đền thờ',
      ref: '2 Các Vua 11–12; 2 Sử-ký 24',
      clues: [
        'Được cô ruột là Giô-sê-ba giấu kín trong Đền thờ Đức Giê-hô-va suốt sáu năm để thoát khỏi cuộc thảm sát dòng dõi vua của bà nội A-tha-li.',
        'Truyền đóng một cái rương có khoét lỗ đặt gần bàn thờ để thu tiền dâng hiến của dân sự dùng vào việc sửa sang Đền thờ.',
        'Lên ngôi vua Giu-đa khi mới 7 tuổi dưới sự dìu dắt của thầy tế lễ thượng phẩm Giê-hô-gia-đa.'
      ]
    },
    {
      id: 'ch94',
      name: 'Ô-xia (Vua Giu-đa)',
      testament: 'Cựu Ước',
      role: 'Vị vua hùng mạnh bị phung vì kiêu ngạo xông hương',
      ref: '2 Sử-ký 26:1–21; Ê-sai 6:1',
      clues: [
        'Lên ngôi năm 16 tuổi, xây nhiều tháp canh, đào nhiều hồ nước, chế tạo khí giới trên tường thành Giê-ru-sa-lem và danh tiếng đồn đến tận Ê-díp-tô.',
        'Năm ông băng hà chính là năm đại tiên tri Ê-sai nhìn thấy khải tượng Chúa ngự trên ngôi cao sang trong Đền thờ.',
        'Khi đã cường thạnh bèn sanh lòng kiêu ngạo, tự ý cầm bình hương vào Đền thờ xông hương trái luật nên bị nổi phung ngay trên trán.'
      ]
    },
    {
      id: 'ch95',
      name: 'Ma-na-se (Vua Giu-đa)',
      testament: 'Cựu Ước',
      role: 'Vị vua trị vì lâu nhất (55 năm) ăn năn trong xiềng xích',
      ref: '2 Các Vua 21:1–18; 2 Sử-ký 33:1–17',
      clues: [
        'Là con trai của vua tin kính Ê-xê-chia nhưng lại trị vì lâu nhất lịch sử Giu-đa (55 năm) và từng dựng lại các nơi cao thờ thần tượng.',
        'Bị các quan tướng vua A-si-ri bắt đóng cùm, lấy xiềng đồng trói dẫn sang Ba-by-lôn.',
        'Trong cảnh hoạn nạn đã hết lòng hạ mình cầu khẩn Đức Chúa Trời, được Ngài nhậm lời tha thứ và đưa trở về ngôi tại Giê-ru-sa-lem.'
      ]
    },
    {
      id: 'ch96',
      name: 'Giô-sa-phát',
      testament: 'Cựu Ước',
      role: 'Vị vua Giu-đa thắng trận bằng đội ca hát ngợi khen',
      ref: '2 Sử-ký 17; 20:1–30',
      clues: [
        'Sai các quan trưởng và người Lê-vi mang sách Luật pháp đi khắp các thành Giu-đa để giảng dạy cho toàn dân.',
        'Khi đối mặt liên quân Mô-áp, Am-môn và núi Sê-i-rơ, ông công bố kiêng ăn và cầu nguyện: “Chúng tôi chẳng biết điều gì phải làm, nhưng mắt chúng tôi ngửa trông nơi Chúa”.',
        'Lập những người ca xướng mặc áo lễ thánh đi ra trước đạo quân hát ngợi khen Đức Giê-hô-va khiến quân thù tự đánh bại lẫn nhau.'
      ]
    },
    {
      id: 'ch97',
      name: 'Ê-bết-Mê-lết',
      testament: 'Cựu Ước',
      role: 'Hoạn quan người Ê-thi-ô-bi giải cứu tiên tri Giê-rê-mi',
      ref: 'Giê-rê-mi 38:7–13; 39:15–18',
      clues: [
        'Được Đức Giê-hô-va hứa riêng sẽ bảo toàn mạng sống ông giữa ngày thành Giê-ru-sa-lem thất thủ vì ông đã tin cậy Ngài.',
        'Can đảm đến tận cửa Bên-gia-min tâu thẳng với vua Xê-đê-kia để xin phép đem 30 người đi cứu một vị tiên tri sắp chết đói.',
        'Là hoạn quan người Ê-thi-ô-bi trong cung vua, lấy giẻ và áo cũ buộc dây dòng xuống hố bùn để kéo tiên tri Giê-rê-mi lên an toàn.'
      ]
    },
    {
      id: 'ch98',
      name: 'Xô-rô-ba-bên',
      testament: 'Cựu Ước',
      role: 'Quan tổng đốc đặt nền xây lại Đền thờ thứ hai',
      ref: 'Ê-xơ-ra 3:2–8; A-ghê 1–2; Xa-cha-ri 4:6–9',
      clues: [
        'Thuộc dòng dõi vua Đa-vít, cùng thầy tế lễ thượng phẩm Giô-suê dẫn đầu đoàn dân Do Thái hồi hương đợt thứ nhất từ Ba-by-lôn.',
        'Được tiên tri A-ghê khích lệ mạnh mẽ và được Đức Giê-hô-va ví như “cái ấn” quý giá trên tay Ngài.',
        'Nhận lời hứa nổi tiếng qua tiên tri Xa-cha-ri: “Ấy chẳng phải là bởi quyền thế, cũng chẳng phải là bởi năng lực, bèn là bởi Thần ta” khi đặt nền xây lại Đền thờ.'
      ]
    },
    {
      id: 'ch99',
      name: 'Sa-đơ-rắc, Mê-sác và A-bết-Nê-gô',
      testament: 'Cựu Ước',
      role: 'Ba thanh niên đức tin giữa lò lửa hừng',
      ref: 'Đa-ni-ên 1:6–7; 3:1–30',
      clues: [
        'Tên Hê-bơ-rơ ban đầu của ba người là Ha-na-nia, Mi-sa-ên và A-xa-ria, cùng học tập tại triều đình Ba-by-lôn với Đa-ni-ên.',
        'Khẳng khái thưa trước mặt vua Nê-bu-cát-nết-sa rằng dầu Đức Chúa Trời chẳng giải cứu đi nữa, họ cũng quyết không thờ lạy tượng vàng.',
        'Bị trói ném vào lò lửa đốt nóng gấp bảy lần nhưng vẫn đi lại bình an cùng Đấng thứ tư, ra khỏi lò mà chẳng một sợi tóc nào bị sém.'
      ]
    },
    {
      id: 'ch100',
      name: 'Hun-đa',
      testament: 'Cựu Ước',
      role: 'Nữ tiên tri xác nhận quyển Luật pháp đời vua Giô-si-a',
      ref: '2 Các Vua 22:14–20; 2 Sử-ký 34:22–28',
      clues: [
        'Là vợ của Sa-lum (người giữ áo lễ), sống tại quận thứ nhì trong thành Giê-ru-sa-lem.',
        'Thầy tế lễ thượng phẩm Hinh-kia cùng thơ ký Sa-phan đã tìm đến tận nhà bà để cầu vấn ý muốn Đức Giê-hô-va.',
        'Là vị nữ tiên tri đã công bố lời phán xác nhận sự ăn năn của vua thiếu niên Giô-si-a sau khi tìm lại được quyển sách Luật pháp trong Đền thờ.'
      ]
    },
    {
      id: 'ch101',
      name: 'Gia-ên',
      testament: 'Cựu Ước',
      role: 'Người nữ can đảm chấm dứt đạo quân Si-sê-ra',
      ref: 'Các Quan Xét 4:17–22; 5:24–27',
      clues: [
        'Vợ của Hê-be người Kê-nít; được nữ tiên tri Đê-bô-ra ca ngợi trong bài ca chiến thắng là người “được phước hơn hết trong các người đàn bà ở trại”.',
        'Khi vị tướng địch chạy bộ đến xin chút nước uống, bà mở bầu sữa mời ông uống rồi lấy mền trùm kín cho ông ngủ.',
        'Lúc tướng Si-sê-ra ngủ say trong trại, bà cầm cái búa và cây nọc trại đóng xuyên qua thái dương ông, ứng nghiệm lời tiên tri của Đê-bô-ra.'
      ]
    },
    {
      id: 'ch102',
      name: 'Mê-tu-sê-la',
      testament: 'Cựu Ước',
      role: 'Người sống thọ nhất được ghi trong Kinh Thánh',
      ref: 'Sáng-thế Ký 5:21–27',
      clues: [
        'Thuộc đời thứ tám kể từ A-đam; năm 187 tuổi ông sanh Lê-méc và còn sống thêm 782 năm nữa.',
        'Là con trai của người đồng đi với Đức Chúa Trời (Hê-nóc) và là ông nội của người đóng tàu vượt Đại Hồng Thủy (Nô-ê).',
        'Hưởng thọ đúng 969 tuổi — giữ kỷ lục là người sống lâu năm nhất từng được ghi chép trong Kinh Thánh.'
      ]
    },
    {
      id: 'ch103',
      name: 'Lót',
      testament: 'Cựu Ước',
      role: 'Cháu Áp-ra-ham được giải cứu khỏi Sô-đôm',
      ref: 'Sáng-thế Ký 13; 19:1–29; 2 Phi-e-rơ 2:7',
      clues: [
        'Sách 2 Phi-e-rơ gọi ông là “người công bình rất đau đớn vì cách ăn ở luông tuồng của bọn gian tà”.',
        'Khi chia đất chăn chiên với chú ruột, ông chọn cả đồng bằng sông Giô-đanh xanh tốt rồi dần dời trại đến tận thành Sô-đôm.',
        'Lần lữa lúc hừng đông nên được hai thiên sứ nắm tay kéo cùng vợ và hai con gái ra khỏi Sô-đôm trước khi mưa lửa và diêm sanh giáng xuống.'
      ]
    },
    {
      id: 'ch104',
      name: 'Giê-trô',
      testament: 'Cựu Ước',
      role: 'Cha vợ khôn ngoan cố vấn cho Môi-se',
      ref: 'Xuất Ê-díp-tô Ký 3:1; 18:1–27',
      clues: [
        'Còn có tên là Rê-u-ên, làm thầy tế lễ xứ Ma-đi-an và là cha của bà Sê-phô-ra.',
        'Đưa vợ và hai con trai của Môi-se ra tận đồng vắng gặp lại Môi-se, rồi dâng của lễ thiêu chúc tụng Đức Giê-hô-va lớn hơn hết mọi thần.',
        'Thấy con rể phải xét xử dân từ sáng đến tối liền khuyên lập hệ thống trưởng ngàn, trưởng trăm, trưởng năm mươi, trưởng mười để san sẻ công việc.'
      ]
    },
    {
      id: 'ch105',
      name: 'Giê-hô-gia-đa',
      testament: 'Cựu Ước',
      role: 'Thầy tế lễ thượng phẩm 130 tuổi bảo vệ dòng dõi Đa-vít',
      ref: '2 Các Vua 11–12; 2 Sử-ký 24:15–16',
      clues: [
        'Nhờ công lao phục hưng sự thờ phượng và tu bổ Đền thờ, ông là vị thầy tế lễ hiếm hoi được chôn cất chung trong phần mộ các vua tại thành Đa-vít.',
        'Sống thọ đến 130 tuổi; trọn đời ông còn sống, vua Giô-ách luôn làm điều thiện trước mặt Đức Giê-hô-va.',
        'Tổ chức đội lính gác bảo vệ hoàng tử 7 tuổi Giô-ách lên ngôi hợp pháp và chấm dứt ách cai trị tàn bạo của A-tha-li.'
      ]
    },
    {
      id: 'ch106',
      name: 'Na-tha-na-ên',
      testament: 'Tân Ước',
      role: 'Người Y-sơ-ra-ên thật không có điều dối trá',
      ref: 'Giăng 1:45–51; 21:2',
      clues: [
        'Quê ở Ca-na xứ Ga-li-lê; thường được nhiều học giả đồng nhất với sứ đồ Ba-thê-lê-my trong danh sách Mười Hai Sứ đồ.',
        'Khi nghe bạn là Phi-líp báo tin về Đấng Mê-si, ông từng hoài nghi hỏi: “Há có vật gì tốt ra từ Na-xa-rét được sao?”.',
        'Được Chúa Jêsus khen “một người Y-sơ-ra-ên thật, trong người không có điều dối trá chi hết” và kinh ngạc khi Chúa nói đã thấy ông lúc ở dưới cây vả.'
      ]
    },
    {
      id: 'ch107',
      name: 'Giô-sép (Người A-ri-ma-thê)',
      testament: 'Tân Ước',
      role: 'Thành viên Tòa Công luận xin xác Chúa Jêsus',
      ref: 'Ma-thi-ơ 27:57–60; Mác 15:43; Lu-ca 23:50–53; Giăng 19:38',
      clues: [
        'Là nghị viên danh giá trong Tòa Công luận nhưng không đồng tình với mưu kế và việc làm của họ chống lại Chúa Jêsus.',
        'Trước kia là môn đồ kín giấu của Chúa vì sợ dân Giu-đa, nhưng đến chiều ngày Thứ Sáu lại dạn dĩ đi gặp tổng đốc Phi-lát.',
        'Xin phép hạ xác Chúa Jêsus xuống, bọc trong tấm vải liệm trắng và đặt vào ngôi mộ mới đục trong vầng đá vốn dành cho chính mình.'
      ]
    },
    {
      id: 'ch108',
      name: 'Si-môn (Người Sy-ren)',
      testament: 'Tân Ước',
      role: 'Người vác thập tự giá theo sau Chúa Jêsus',
      ref: 'Ma-thi-ơ 27:32; Mác 15:21; Lu-ca 23:26',
      clues: [
        'Tin Lành Mác nhắc đích danh ông là cha của hai tín đồ quen thuộc với Hội Thánh đầu tiên là A-léc-xan-đơ và Ru-phu.',
        'Quê gốc ở vùng Bắc Phi (thành Sy-ren), đang từ ngoài ruộng đi ngang qua đường vào thành Giê-ru-sa-lem.',
        'Bị quân lính La Mã bắt ép vác cây thập tự giá đi theo sau Đức Chúa Jêsus trên con đường lên đồi Gô-gô-tha.'
      ]
    },
    {
      id: 'ch109',
      name: 'An-ne (Nữ tiên tri)',
      testament: 'Tân Ước',
      role: 'Nữ tiên tri 84 tuổi ngày đêm cầu nguyện trong Đền thờ',
      ref: 'Lu-ca 2:36–38',
      clues: [
        'Con gái của Pha-nu-ên thuộc chi phái A-se; sau bảy năm chung sống với chồng, bà ở góa đến năm 84 tuổi.',
        'Chẳng hề rời khỏi Đền thờ Giê-ru-sa-lem, cứ đêm ngày kiêng ăn và cầu nguyện phục vụ Đức Chúa Trời.',
        'Đến đúng giờ Hài Nhi Jêsus được dâng trong Đền thờ, bà cất lời ngợi khen Đức Chúa Trời và nói về Con Trẻ cho hết thảy người mong đợi sự giải cứu.'
      ]
    },
    {
      id: 'ch110',
      name: 'Xa-cha-ri (Thầy tế lễ)',
      testament: 'Tân Ước',
      role: 'Thầy tế lễ ban A-bi-gia & cha của Giăng Báp-tít',
      ref: 'Lu-ca 1:5–25; 1:57–79',
      clues: [
        'Thuộc ban A-bi-gia; cả ông và vợ là Ê-li-sa-bét đều công bình trước mặt Đức Chúa Trời nhưng hiếm muộn đến tuổi già.',
        'Bắt thăm trúng phiên vào nơi thánh dâng hương thì thấy thiên sứ Gáp-ri-ên đứng bên hữu bàn thờ xông hương.',
        'Vì nghi ngờ lời báo tin nên bị câm cho đến ngày xin tấm bảng nhỏ viết dòng chữ “Giăng là tên nó”, liền mở miệng cất bài ca ngợi khen.'
      ]
    },
    {
      id: 'ch111',
      name: 'A-na-nia (Tại Đa-mách)',
      testament: 'Tân Ước',
      role: 'Môn đồ đặt tay chữa sáng mắt cho Sau-lơ',
      ref: 'Công-vụ Các Sứ-đồ 9:10–18; 22:12–16',
      clues: [
        'Được Phao-lô làm chứng là người tin kính giữ luật pháp, được hết thảy dân Giu-đa ở Đa-mách khen ngợi.',
        'Được Chúa hiện thấy sai đi lên “đường Ngay thẳng” đến nhà Giu-đa tìm một người Tạt-sơ đang cầu nguyện.',
        'Dù ban đầu e ngại tiếng tăm bắt bớ của Sau-lơ, ông vẫn vâng lời đến đặt tay gọi “Hỡi anh Sau-lơ” để vảy rớt khỏi mắt và làm báp-têm cho ông.'
      ]
    },
    {
      id: 'ch112',
      name: 'Đô-ca (Ta-bi-tha)',
      testament: 'Tân Ước',
      role: 'Nữ môn đồ giàu lòng nhân ái tại Giốp-bê',
      ref: 'Công-vụ Các Sứ-đồ 9:36–42',
      clues: [
        'Tên tiếng A-ram của bà có nghĩa là “con linh dương”; là người nữ duy nhất trong Tân Ước được gọi trực tiếp bằng danh từ “nữ môn đồ”.',
        'Khi bà qua đời, các bà góa tại thành Giốp-bê đứng khóc lóc và giơ ra những áo lót, áo choàng bà từng tự tay may tặng lúc còn sống.',
        'Sứ đồ Phi-e-rơ quỳ xuống cầu nguyện rồi gọi tên bà truyền hãy chỗi dậy, khiến bà mở mắt sống lại trước niềm vui lớn của cả thành.'
      ]
    },
    {
      id: 'ch113',
      name: 'Ơ-tích',
      testament: 'Tân Ước',
      role: 'Chàng thanh niên té từ lầu ba tại Trô-ách',
      ref: 'Công-vụ Các Sứ-đồ 20:7–12',
      clues: [
        'Xuất hiện trong buổi nhóm bẻ bánh ngày thứ nhất trong tuần lễ tại thành Trô-ách khi có nhiều đèn thắp sáng trong phòng cao.',
        'Ngồi trên cửa sổ lắng nghe sứ đồ Phao-lô giảng kéo dài đến tận nửa đêm rồi dần bị giấc ngủ mê đè nặng.',
        'Ngủ gục té từ tầng lầu thứ ba xuống đất chết, nhưng sứ đồ Phao-lô chạy xuống ôm lấy và ông được sống lại hoàn toàn.'
      ]
    },
    {
      id: 'ch114',
      name: 'Ép-ba-phô-đích',
      testament: 'Tân Ước',
      role: 'Ủy viên tận tụy của Hội Thánh Phi-líp',
      ref: 'Phi-líp 2:25–30; 4:18',
      clues: [
        'Được sứ đồ Phao-lô gọi bằng ba danh hiệu đầy trân trọng: “anh em tôi, bạn cùng làm việc và cùng chiến trận với tôi”.',
        'Mang quà tiếp tế đầy hương thơm của Hội Thánh Phi-líp vượt đường xa đến thăm nuôi Phao-lô trong cảnh tù đày.',
        'Liều mạng sống đến nỗi lâm bệnh nặng gần chết vì công việc Đấng Christ, nhưng Đức Chúa Trời thương xót chữa lành để ông trở về với Hội Thánh.'
      ]
    },
    {
      id: 'ch115',
      name: 'Phê-bê',
      testament: 'Tân Ước',
      role: 'Nữ chấp sự Hội Thánh Xen-cơ-rê',
      ref: 'Rô-ma 16:1–2',
      clues: [
        'Phục vụ tại thành phố cảng Xen-cơ-rê gần Cô-rinh-tô và thường được các học giả tin là người trực tiếp mang bức thư Rô-ma đến thủ đô Đế quốc.',
        'Được sứ đồ Phao-lô hết lời tiến cử ở đầu chương cuối thư Rô-ma, dặn Hội Thánh tiếp rước xứng đáng với thánh đồ.',
        'Là nữ chấp sự đầu tiên được nêu tên trong Tân Ước, người đã giúp đỡ rất nhiều tín đồ và cả chính sứ đồ Phao-lô.'
      ]
    },
    {
      id: 'ch116',
      name: 'A-ga-bút',
      testament: 'Tân Ước',
      role: 'Tiên tri Tân Ước tiên báo nạn đói & Phao-lô bị bắt',
      ref: 'Công-vụ Các Sứ-đồ 11:27–28; 21:10–11',
      clues: [
        'Từ Giê-ru-sa-lem xuống An-ti-ốt nhờ Đức Thánh Linh báo trước một cơn đói lớn khắp thiên hạ, ứng nghiệm vào đời hoàng đế Cơ-lốt.',
        'Xuất hiện lần thứ hai tại nhà người truyền giảng Phi-líp ở thành Sê-sa-rê để chuyển lời cảnh báo cho đoàn truyền giáo.',
        'Lấy chính dây lưng của sứ đồ Phao-lô tự trói tay chân mình để báo trước người có dây lưng ấy sẽ bị trói nộp cho dân ngoại tại Giê-ru-sa-lem.'
      ]
    },
    {
      id: 'ch117',
      name: 'Rô-đơ',
      testament: 'Tân Ước',
      role: 'Cô tớ gái mừng quá quên mở cổng cho Phi-e-rơ',
      ref: 'Công-vụ Các Sứ-đồ 12:12–16',
      clues: [
        'Phục vụ trong nhà bà Ma-ri (mẹ Giăng Mác) tại Giê-ru-sa-lem, nơi đông đảo tín đồ đang nhóm hiệp khẩn thiết cầu nguyện ban đêm.',
        'Khi chạy vào báo tin vui, mọi người trong nhà tưởng cô bị điên hoặc chỉ là thiên sứ của vị sứ đồ.',
        'Nghe tiếng gõ cổng ngoài và nhận ra đúng giọng sứ đồ Phi-e-rơ vừa thoát tù, cô mừng rỡ quá đến nỗi quên cả mở cửa mà chạy thẳng vào báo tin.'
      ]
    },
    {
      id: 'ch118',
      name: 'Ma-thia',
      testament: 'Tân Ước',
      role: 'Sứ đồ được chọn thay thế Giu-đa Ích-ca-ri-ốt',
      ref: 'Công-vụ Các Sứ-đồ 1:21–26',
      clues: [
        'Đã từng đồng hành với Chúa Jêsus suốt từ phép báp-têm của Giăng cho đến ngày Ngài thăng thiên và là nhân chứng của sự sống lại.',
        'Cùng với Giô-sép (cũng gọi là Ba-sa-ba hay Giút-tơ) là hai ứng viên được khoảng 120 môn đồ đề cử tại phòng cao.',
        'Sau khi các sứ đồ cầu nguyện và bắt thăm, lá thăm trúng nhằm ông để bổ khuyết vào hàng ngũ Mười Hai Sứ đồ thay Giu-đa.'
      ]
    },
    {
      id: 'ch119',
      name: 'Gai-út',
      testament: 'Tân Ước',
      role: 'Người anh em hiếu khách nhận thư 3 Giăng',
      ref: '3 Giăng 1:1–8',
      clues: [
        'Được “Trưởng lão” chúc phước bằng lời quen thuộc: “Cầu xin anh được thạnh vượng trong mọi sự, và được khỏe mạnh phần xác anh cũng như đã được thạnh vượng về phần linh hồn anh vậy”.',
        'Sống trái ngược hoàn toàn với Đi-ô-trép kiêu ngạo, ông nổi tiếng nhờ tấm lòng tiếp đãi trung tín các anh em truyền giáo từ xa đến.',
        'Là người anh em yêu dấu bước đi trong lẽ thật — người trực tiếp nhận bức thư ngắn 3 Giăng trong Tân Ước.'
      ]
    },
    {
      id: 'ch120',
      name: 'Ê-pháp-ra',
      testament: 'Tân Ước',
      role: 'Người đồng lao chiến đấu trong sự cầu nguyện cho Cô-lô-se',
      ref: 'Cô-lô-se 1:7; 4:12–13; Phi-lê-môn 1:23',
      clues: [
        'Được sứ đồ Phao-lô gọi là “bạn đồng tù trong Đức Chúa Jêsus Christ” ở cuối thư Phi-lê-môn và là người truyền Tin Lành ban đầu cho quê hương mình.',
        'Hết lòng khó nhọc không chỉ cho quê nhà Cô-lô-se mà còn cho hai Hội Thánh lân cận là Lao-đi-xê và Hi-ê-ra-bô-li.',
        'Là tấm gương cầu thay nổi tiếng trong thư Cô-lô-se 4:12 — “vì anh em chiến đấu không thôi trong khi cầu nguyện”.'
      ]
    }
  ];

  LGK.bibleCharacters = {
    LIST: BIBLE_CHARACTERS
  };
})(window);
