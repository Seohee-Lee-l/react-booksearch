const API_KEY="c0128bb90de1210bc7ceb927fcad35be6febff9eb333fc66eec63c64c38b5693";
const {useState, useEffect}=React;

function BookItem({book}) {
    return (
        <div className='book-item'>
            <span className='rank-badge'>{book.rank}</span>
            <h4 className='book-title'>{book.title}</h4>
            <p className='book-author'>{book.author}</p>
        </div>
    );
}

function BookListContainer({data, loading}) {
    if (loading) {
        return <div className='loading-spinner'>📚 책 정보를 로딩 중...</div>
    }

    if (data.length===0) {
        return <p className='no-result'>검색 결과가 없습니다.</p>
    }

    return (
        <section className='book-list-section'>
            <h2 className='section-title'>검색 결과 ({data.length}건)</h2>

            <div className='book-grid'>
                {data.map((book)=> (
                    <BookItem key={book.id} book={book} />
                ))}
            </div>
        </section>
    );
}

function SearchBar({searchText, setSearchText, handleSearchSubmit}) {
    const handleInputChange=(e)=> {
        setSearchText(e.target.value);
    }

    return (
        <form onSubmit={handleSearchSubmit} className='search-form'>
            <input
                type='text'
                value={searchText}
                onChange={handleInputChange}
                placeholder='도서 제목, 저자 등을 검색하세요...'
            />

            <button type='submit'>검색</button>
        </form>
    );
}

function App() {
    const [searchText, setSearchText] = useState('');
    const [bookData, setBookData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchBooks(searchText);
    }

    const fetchBooks = async (keyword) => {
        if (!keyword) {
            setBookData([]); // 키워드가 없으면 결과도 비웁니다.
            return;
        }

        setLoading(true);
        setError(null);

        const API_URL = `https://www.nl.go.kr/NL/search/openApi/search.do?key=${API_KEY}&apiType=json&kwd=${encodeURIComponent(keyword)}&pageNum=1&pageSize=10`;

        console.log('API 호출 URL:', API_URL);
        
        try {
            const response = await fetch(API_URL); 

            if (!response.ok) {
                throw new Error(`API 요청 실패! 상태 코드: ${response.status}`);
            }

            const result = await response.json(); 
            
            // API 응답 구조 확인
            console.log('전체 API 응답:', result);
            console.log('result.docs:', result.docs);
            console.log('result.result:', result.result);
            
            // 국립중앙도서관 API 응답 구조에 따라 데이터 추출
            let dataDocs = [];
            
            if (result.result && Array.isArray(result.result)) {
                dataDocs = result.result;
            } else if (result.docs && Array.isArray(result.docs)) {
                dataDocs = result.docs;
            } else if (Array.isArray(result)) {
                dataDocs = result;
            }
            
            console.log('추출된 docs:', dataDocs);
              // HTML 태그 제거 함수
            const removeHtmlTags = (str) => {
                if (typeof str !== 'string') return str;
                return str.replace(/<[^>]*>/g, '').trim();
            };
              // 실제 데이터로 매핑
            const mappedData = dataDocs.map((doc, index) => ({
                id: doc.id || doc.isbn || doc.controlNumber || index,
                title: removeHtmlTags(doc.title || doc.titleInfo || '제목 없음'),
                author: removeHtmlTags(doc.author || doc.authorInfo || '저자 미상'), 
                rank: index + 1
            }));

            console.log('매핑된 데이터:', mappedData);
            setBookData(mappedData);

        } catch (err) {
            setError('데이터를 불러오는 데 문제가 발생했습니다: ' + err.message);
            setBookData([]);
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // 초기 로딩시에는 fetchBooks 호출하지 않음
        // fetchBooks(searchText); 
    }, []);
    
    return (
        <div className='app-main'>
            <header className='main-header'>
                <h1 onClick={() => {
                    setSearchText('');
                    setBookData([]);
                    setError(null);
                }}>도서 검색</h1>

                <div className='header-subtitle'>
                    <div className='bar'></div>
                    <div className='bar'></div>
                    <div className='bar'></div>
                </div>
            </header>

            <SearchBar
                searchText={searchText}
                setSearchText={setSearchText}
                handleSearchSubmit={handleSearchSubmit}
            />

            <main>
                {error && <div className='error-message'>{error}</div>}

                <BookListContainer
                    data={bookData}
                    loading={loading}
                />
            </main>

            <nav className='menu'>
                <div className='menuClose'>X</div>

                <ul>
                    <li><a href='#'>탐색</a></li>
                    <li><a href='#'>마이 라이브러리</a></li>
                    <li><a href='#'>로그인</a></li>
                </ul>
            </nav>
        </div>
    );
}

ReactDOM.render(
    <App />,
    document.getElementById('root')
);