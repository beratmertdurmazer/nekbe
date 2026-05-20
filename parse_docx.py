import os
import zipfile
import xml.etree.ElementTree as ET

def docx_to_markdown(docx_path):
    """
    Extracts text from a .docx file and returns a clean Markdown-like representation,
    handling headings, lists, tables, and standard paragraphs to preserve formatting.
    """
    if not os.path.exists(docx_path):
        return f"File not found: {docx_path}"
        
    try:
        with zipfile.ZipFile(docx_path) as docx:
            xml_content = docx.read('word/document.xml')
            root = ET.fromstring(xml_content)
            
            # Define namespaces
            ns = {
                'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
            }
            
            body = root.find('w:body', ns)
            if body is None:
                return "Could not find body in document XML."
                
            markdown_lines = []
            
            # Helper to extract text from an element
            def get_text(element):
                text_parts = []
                for t in element.findall('.//w:t', ns):
                    if t.text:
                        text_parts.append(t.text)
                return "".join(text_parts)
            
            # Iterate through child elements of the body
            for child in body:
                tag = child.tag.split('}')[-1]
                
                if tag == 'p':  # Paragraph
                    # Check paragraph style (like heading)
                    pPr = child.find('w:pPr', ns)
                    heading_level = None
                    if pPr is not None:
                        pStyle = pPr.find('w:pStyle', ns)
                        if pStyle is not None:
                            val = pStyle.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val')
                            if val and val.startswith('Heading'):
                                try:
                                    heading_level = int(val.replace('Heading', ''))
                                except ValueError:
                                    pass
                    
                    text = get_text(child).strip()
                    if not text:
                        continue
                        
                    if heading_level:
                        markdown_lines.append(f"\n{'#' * heading_level} {text}\n")
                    else:
                        # Simple list detection (bullet or numbered)
                        is_list = False
                        if pPr is not None:
                            numPr = pPr.find('w:numPr', ns)
                            if numPr is not None:
                                is_list = True
                        
                        if is_list:
                            markdown_lines.append(f"- {text}")
                        else:
                            markdown_lines.append(text)
                            
                elif tag == 'tbl':  # Table
                    markdown_lines.append("\n[TABLE]")
                    for row in child.findall('.//w:tr', ns):
                        row_cells = []
                        for cell in row.findall('.//w:tc', ns):
                            cell_text = " ".join([get_text(p).strip() for p in cell.findall('.//w:p', ns)]).strip()
                            row_cells.append(cell_text)
                        markdown_lines.append(" | ".join(row_cells))
                    markdown_lines.append("[/TABLE]\n")
            
            return "\n".join(markdown_lines)
            
    except Exception as e:
        return f"Error reading docx {docx_path}: {str(e)}"

def main():
    src_dir = "/Users/beratmert/Gazze Belgesel/İçerikler"
    out_dir = "/Users/beratmert/Gazze Belgesel/İçerikler_extracted"
    os.makedirs(out_dir, exist_ok=True)
    
    files = [
        "1. EVDEN SONRA.docx",
        "2. Kül ve Zeytinyağı Nablus'un Son Kuleleri.docx",
        "3. Paslı Anahtar.docx"
    ]
    
    for filename in files:
        full_path = os.path.join(src_dir, filename)
        print(f"Parsing: {filename}...")
        md_content = docx_to_markdown(full_path)
        
        out_filename = filename.replace(".docx", ".md")
        out_path = os.path.join(out_dir, out_filename)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(md_content)
        print(f"Saved: {out_filename} ({len(md_content)} chars)")

if __name__ == "__main__":
    main()
