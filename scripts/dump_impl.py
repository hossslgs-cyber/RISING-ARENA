from pypdf import PdfReader

def main():
    reader = PdfReader('Arena_Rising_Implementation_Plan.pdf')
    out = open('impl_extracted.txt','w',encoding='utf-8')
    for p in reader.pages:
        out.write(p.extract_text() or '')
        out.write('\n\n')
    out.close()
    print('Wrote impl_extracted.txt')

if __name__ == '__main__':
    main()
