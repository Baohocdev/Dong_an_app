import asyncio
import re
from pathlib import Path
import edge_tts


VOICE_FEMALE = "vi-VN-HoaiMyNeural"
VOICE_MALE = "vi-VN-NamMinhNeural"


def prepare_vietnamese_speech(reference: str, text: str) -> str:
    """Normalize Bible references and biblical names for natural Vietnamese TTS."""
    ref_clean = re.sub(r"(\d+):(\d+)\s*[-–]\s*(\d+)", r"chương \1, câu \2 đến câu \3", reference)
    ref_clean = re.sub(r"(\d+):(\d+)", r"chương \1, câu \2", ref_clean)

    body = text
    replacements = {
        "Đức Chúa Jêsus Christ": "Đức Chúa Giê-xu Cơ-đốc",
        "Jêsus Christ": "Giê-xu Cơ-đốc",
        "Jêsus": "Giê-xu",
        "Christ": "Cơ-đốc",
    }
    for old, new in replacements.items():
        body = body.replace(old, new)

    return f"{ref_clean}. {body}"


SEED_VERSES = [
    ("seed-john-3-16", "Giăng 3:16", "Vì Đức Chúa Trời yêu thương thế gian, đến nỗi đã ban Con một của Ngài, hầu cho hễ ai tin Con ấy không bị hư mất mà được sự sống đời đời."),
    ("seed-phil-4-13", "Phi-líp 4:13", "Tôi làm được mọi sự nhờ Đấng ban thêm sức cho tôi."),
    ("seed-phil-4-6-7", "Phi-líp 4:6-7", "Chớ lo phiền chi hết, nhưng trong mọi sự hãy dùng lời cầu nguyện, nài xin, và sự tạ ơn mà trình các sự cầu xin của mình cho Đức Chúa Trời. Sự bình an của Đức Chúa Trời vượt quá mọi sự hiểu biết, sẽ giữ gìn lòng và ý tưởng anh em trong Đức Chúa Jêsus Christ."),
    ("seed-psalm-23-1-2", "Thi Thiên 23:1-2", "Đức Giê-hô-va là Đấng chăn giữ tôi: tôi sẽ chẳng thiếu thốn gì. Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi, dẫn tôi đến mé nước bình tịnh."),
    ("seed-rom-8-28", "Rô-ma 8:28", "Vả, chúng ta biết rằng mọi sự hiệp lại làm ích cho kẻ yêu mến Đức Chúa Trời, tức là cho kẻ được gọi theo ý muốn Ngài đã định."),
    ("seed-prov-3-5-6", "Châm Ngôn 3:5-6", "Hãy hết lòng tin cậy Đức Giê-hô-va, chớ nương cậy nơi sự thông sáng của con; phàm trong các việc làm của con, khá nhận biết Ngài, thì Ngài sẽ chỉ dẫn các nẻo của con."),
    ("seed-josh-1-9", "Giô-suê 1:9", "Ta há không có phán dặn ngươi sao? Hãy vững lòng bền chí, chớ run sợ, chớ kinh khủng; vì Giê-hô-va Đức Chúa Trời ngươi vẫn ở cùng ngươi trong mọi nơi ngươi đi."),
    ("seed-isa-41-10", "Ê-sai 41:10", "Đừng sợ, vì ta ở với ngươi; chớ kinh khiếp, vì ta là Đức Chúa Trời ngươi! Ta sẽ bổ sức cho ngươi; phải, ta sẽ giúp đỡ ngươi, lấy tay hữu công bình ta mà nâng đỡ ngươi."),
    ("seed-jer-29-11", "Giê-rê-mi 29:11", "Đức Giê-hô-va phán: Vì ta biết ý tưởng ta nghĩ đối cùng các ngươi, là ý tưởng bình an, không phải tai họa, để cho các ngươi được sự trông cậy trong lúc cuối cùng của mình."),
    ("seed-matt-11-28", "Ma-thi-ơ 11:28", "Hỡi những kẻ mệt mỏi và gánh nặng, hãy đến cùng ta, ta sẽ cho các ngươi được yên nghỉ."),
    ("seed-1cor-13-4-5", "1 Cô-rinh-tô 13:4-5", "Tình yêu thương hay nhịn nhục; tình yêu thương hay nhân từ; tình yêu thương chẳng ghen tị, chẳng khoe mình, chẳng lên mình kiêu ngạo, chẳng làm điều trái phép, chẳng kiếm tư lợi, chẳng nóng giận, chẳng nghi ngờ sự dữ."),
    ("seed-psalm-119-11", "Thi Thiên 119:11", "Tôi đã giấu lời Chúa trong lòng tôi, để tôi không phạm tội cùng Chúa."),
    ("seed-james-1-5", "Gia-cơ 1:5", "Ví bằng trong anh em có kẻ kém khôn ngoan, hãy cầu xin Đức Chúa Trời, là Đấng ban cho mọi người cách rộng rãi, không trách móc ai, thì kẻ ấy sẽ được ban cho."),
    ("seed-heb-11-1", "Hê-bơ-rơ 11:1", "Vả, đức tin là sự biết chắc vững vàng của những điều mình đang trông mong, là bằng cớ của những điều mình chẳng xem thấy."),
    ("seed-1thess-5-16-18", "1 Tê-sa-lô-ni-ca 5:16-18", "Hãy vui mừng mãi mãi, cầu nguyện không thôi, phàm việc gì cũng phải tạ ơn Chúa; vì ý muốn của Đức Chúa Trời trong Đức Chúa Jêsus Christ đối với anh em là như vậy."),
]


async def build_all():
    out_dir = Path(__file__).parent / "assets" / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)

    for vid, ref, txt in SEED_VERSES:
        out_path = out_dir / f"{vid}.mp3"
        if out_path.exists() and out_path.stat().st_size > 5000:
            print(f"SKIP {out_path.name} ({out_path.stat().st_size // 1024} KB)")
            continue
        spoken = prepare_vietnamese_speech(ref, txt)
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(spoken, voice=VOICE_FEMALE, rate="-6%")
                await communicate.save(str(out_path))
                print(f"OK {out_path.name} ({out_path.stat().st_size // 1024} KB)", flush=True)
                break
            except Exception as exc:
                if attempt == 2:
                    raise
                print(f"Retry {vid} ({exc})...", flush=True)
                await asyncio.sleep(1.0)
        await asyncio.sleep(0.25)


if __name__ == "__main__":
    asyncio.run(build_all())
