# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - heading "TodoList App" [level=1] [ref=e5]
      - paragraph [ref=e6]: 할일 관리 애플리케이션
    - generic [ref=e7]:
      - heading "새 할일 추가" [level=2] [ref=e8]
      - generic [ref=e9]:
        - generic [ref=e10]:
          - generic [ref=e11]: 제목 *
          - textbox "제목 *" [ref=e12]:
            - /placeholder: 할일을 입력하세요
        - generic [ref=e13]:
          - generic [ref=e14]: 설명 (선택)
          - textbox "설명 (선택)" [ref=e15]:
            - /placeholder: 상세 설명을 입력하세요 (선택사항)
        - button "할일 추가" [ref=e16]
    - generic [ref=e17]:
      - generic [ref=e18]:
        - paragraph [ref=e19]: 전체
        - paragraph [ref=e20]: "0"
      - generic [ref=e21]:
        - paragraph [ref=e22]: 진행중
        - paragraph [ref=e23]: "0"
      - generic [ref=e24]:
        - paragraph [ref=e25]: 완료
        - paragraph [ref=e26]: "0"
    - generic [ref=e27]:
      - heading "할일 목록" [level=2] [ref=e28]
      - generic [ref=e29]:
        - img [ref=e31]
        - paragraph [ref=e33]: 할일이 없습니다
        - paragraph [ref=e34]: 새로운 할일을 추가해보세요
  - button "Open Next.js Dev Tools" [ref=e40] [cursor=pointer]:
    - img [ref=e41]
  - alert [ref=e46]
```