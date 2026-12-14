import zipfile
import xml.etree.ElementTree as ET
import os

os.makedirs("specs_extracted", exist_ok=True)
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}

for fname in os.listdir("specs"):
    if fname.endswith(".docx"):
        docx_path = os.path.join("specs", fname)
        out_path = os.path.join("specs_extracted", fname.replace(".docx", ".txt"))
        with zipfile.ZipFile(docx_path) as z:
            xml_content = z.read("word/document.xml")
            tree = ET.fromstring(xml_content)
            paragraphs = []
            for p in tree.iter(f"{{{ns['w']}}}p"):
                texts = [node.text for node in p.iter(f"{{{ns['w']}}}t") if node.text]
                if texts:
                    paragraphs.append("".join(texts))
            with open(out_path, "w", encoding="utf-8") as f:
                f.write("\n\n".join(paragraphs))
        print(f"Extracted {fname} -> {len(paragraphs)} paragraphs")
