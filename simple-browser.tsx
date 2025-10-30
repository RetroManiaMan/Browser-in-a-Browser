import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, Plus, X, Star, Clock, Menu } from 'lucide-react';

export default function SimpleBrowser() {
  const [tabs, setTabs] = useState([
    { id: 1, url: 'https://webdesktop.net/', title: 'WebDesktop', favicon: '🌐' }
  ]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [inputUrl, setInputUrl] = useState('https://webdesktop.net/');
  const [history, setHistory] = useState([]);
  const [bookmarks, setBookmarks] = useState([
    { url: 'https://webdesktop.net/', title: 'WebDesktop', favicon: '🌐' },
    { url: 'https://www.github.com', title: 'GitHub', favicon: '💻' }
  ]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const iframeRef = useRef(null);
  const nextTabId = useRef(2);

  const activeTab = tabs.find(t => t.id === activeTabId);

  useEffect(() => {
    if (activeTab) {
      setInputUrl(activeTab.url);
    }
  }, [activeTabId, activeTab]);

  const navigate = (url) => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const updatedTabs = tabs.map(tab => 
      tab.id === activeTabId ? { ...tab, url, title: new URL(url).hostname } : tab
    );
    setTabs(updatedTabs);
    setInputUrl(url);

    const historyEntry = {
      url,
      title: new URL(url).hostname,
      timestamp: new Date().toLocaleString()
    };
    setHistory(prev => [historyEntry, ...prev.slice(0, 49)]);
  };

  const handleNavigate = () => {
    navigate(inputUrl);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleNavigate();
    }
  };

  const addTab = () => {
    const newTab = {
      id: nextTabId.current++,
      url: 'https://webdesktop.net/',
      title: 'New Tab',
      favicon: '🌐'
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newTab.id);
  };

  const closeTab = (tabId, e) => {
    e.stopPropagation();
    const newTabs = tabs.filter(t => t.id !== tabId);
    if (newTabs.length === 0) {
      addTab();
    } else if (activeTabId === tabId) {
      setActiveTabId(newTabs[0].id);
    }
    setTabs(newTabs);
  };

  const refresh = () => {
    if (iframeRef.current) {
      iframeRef.current.src = activeTab.url;
    }
  };

  const goHome = () => {
    navigate('https://webdesktop.net/');
  };

  const addBookmark = () => {
    if (activeTab && !bookmarks.find(b => b.url === activeTab.url)) {
      setBookmarks([...bookmarks, {
        url: activeTab.url,
        title: activeTab.title,
        favicon: activeTab.favicon
      }]);
    }
  };

  const isBookmarked = activeTab && bookmarks.some(b => b.url === activeTab.url);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <div className="flex items-center bg-gray-800 text-white px-2 pt-2">
        <div className="flex flex-1 overflow-x-auto">
          {tabs.map(tab => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg cursor-pointer min-w-[150px] max-w-[200px] ${
                tab.id === activeTabId ? 'bg-white text-gray-800' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              <span>{tab.favicon}</span>
              <span className="flex-1 truncate text-sm">{tab.title}</span>
              <X
                size={14}
                onClick={(e) => closeTab(tab.id, e)}
                className="hover:text-red-500"
              />
            </div>
          ))}
        </div>
        <button
          onClick={addTab}
          className="p-2 hover:bg-gray-700 rounded ml-2"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 bg-white p-3 border-b shadow-sm">
        <button onClick={() => window.history.back()} className="p-2 hover:bg-gray-100 rounded">
          <ArrowLeft size={20} />
        </button>
        <button onClick={() => window.history.forward()} className="p-2 hover:bg-gray-100 rounded">
          <ArrowRight size={20} />
        </button>
        <button onClick={refresh} className="p-2 hover:bg-gray-100 rounded">
          <RotateCw size={20} />
        </button>
        <button onClick={goHome} className="p-2 hover:bg-gray-100 rounded">
          <Home size={20} />
        </button>

        <div className="flex-1 flex">
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 px-4 py-2 border rounded-l-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter URL..."
          />
          <button
            onClick={handleNavigate}
            className="px-6 bg-blue-500 text-white rounded-r-full hover:bg-blue-600"
          >
            Go
          </button>
        </div>

        <button
          onClick={addBookmark}
          className={`p-2 hover:bg-gray-100 rounded ${isBookmarked ? 'text-yellow-500' : ''}`}
        >
          <Star size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => { setShowBookmarks(!showBookmarks); setShowHistory(false); }}
          className="p-2 hover:bg-gray-100 rounded"
        >
          <Menu size={20} />
        </button>
      </div>

      {(showBookmarks || showHistory) && (
        <div className="absolute right-0 top-[104px] w-80 bg-white border-l shadow-lg h-[calc(100%-104px)] overflow-y-auto z-10">
          <div className="flex border-b">
            <button
              onClick={() => { setShowBookmarks(true); setShowHistory(false); }}
              className={`flex-1 py-3 ${showBookmarks ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-600'}`}
            >
              Bookmarks
            </button>
            <button
              onClick={() => { setShowHistory(true); setShowBookmarks(false); }}
              className={`flex-1 py-3 ${showHistory ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-600'}`}
            >
              History
            </button>
          </div>

          {showBookmarks && (
            <div className="p-4">
              {bookmarks.map((bookmark, idx) => (
                <div
                  key={idx}
                  onClick={() => { navigate(bookmark.url); setShowBookmarks(false); }}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded cursor-pointer mb-2"
                >
                  <span className="text-2xl">{bookmark.favicon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{bookmark.title}</div>
                    <div className="text-xs text-gray-500 truncate">{bookmark.url}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showHistory && (
            <div className="p-4">
              {history.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => { navigate(item.url); setShowHistory(false); }}
                  className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded cursor-pointer mb-2"
                >
                  <Clock size={16} className="mt-1 text-gray-400" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.title}</div>
                    <div className="text-xs text-gray-500 truncate">{item.url}</div>
                    <div className="text-xs text-gray-400 mt-1">{item.timestamp}</div>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="text-center text-gray-500 py-8">No history yet</div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 relative">
        <iframe
          ref={iframeRef}
          src={activeTab?.url}
          className="w-full h-full border-0"
          title="Browser Content"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      </div>
    </div>
  );
}