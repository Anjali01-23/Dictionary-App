import { useState } from "react";
import Axios from "axios";
import { FaSearch } from "react-icons/fa";
import { FcSpeaker } from "react-icons/fc";
import "./App.css";

function App() {
  const [data, setData] = useState(null);
  const [searchWord, setSearchWord] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function getMeaning() {
    if (!searchWord.trim()) return;
    
    setLoading(true);
    setError(null);
    
    Axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${searchWord}`)
      .then((response) => {
        setData(response.data[0]);
        setLoading(false);
      })
      .catch((err) => {
        setError("Word not found. Please try another word.");
        setData(null);
        setLoading(false);
      });
  }

  function playAudio() {
    if (data?.phonetics?.length) {
      const phoneticWithAudio = data.phonetics.find(phonetic => phonetic.audio);
      if (phoneticWithAudio) {
        const audio = new Audio(phoneticWithAudio.audio);
        audio.play().catch(e => console.error("Error playing audio:", e));
      }
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      getMeaning();
    }
  };

  return (
    <div className="App">
      <h1>Free Dictionary</h1>
      <div className="searchBox">
        <input
          type="text"
          placeholder="Search for a word..."
          value={searchWord}
          onChange={(e) => setSearchWord(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button onClick={getMeaning} disabled={loading || !searchWord.trim()}>
          {loading ? "Searching..." : <FaSearch size="20px" />}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {data && (
        <div className="showResults">
          <div className="word-header">
            <h2>{data.word}</h2>
            {data.phonetics?.some(p => p.audio) && (
              <button onClick={playAudio} className="speaker-btn">
                <FcSpeaker size="26px" />
              </button>
            )}
            {data.phonetic && <span className="phonetic">/{data.phonetic}/</span>}
          </div>

          {data.meanings?.map((meaning, index) => (
            <div key={index} className="meaning">
              <h3>{meaning.partOfSpeech}</h3>
              
              <h4>Definitions:</h4>
              <ol>
                {meaning.definitions?.slice(0, 3).map((def, i) => (
                  <li key={i}>
                    <p>{def.definition}</p>
                    {def.example && <p className="example">Example: "{def.example}"</p>}
                  </li>
                ))}
              </ol>

              {meaning.synonyms?.length > 0 && (
                <div className="synonyms">
                  <h4>Synonyms:</h4>
                  <p>{meaning.synonyms.join(", ")}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;