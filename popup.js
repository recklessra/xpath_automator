// A/B Test for Affiliate Links
const ADS = [
  {
    title: "最短30分で報酬を現金化【ラボル】",
    desc: "フリーランス向け即日資金調達（ファクタリング）サービス",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+DXWFQQ+40JM+1BNBJN"
  },
  {
    title: "AIがあなたに最適な案件をマッチ",
    desc: "国内最大級ITフリーランス案件サイト「フリーランスボード」",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1JDI+82JJZM+5R1M+62MDD"
  },
  {
    title: "あなたの自動化スキルを出品しませんか",
    desc: "ココナラでスクレイピング・自動化案件を受注・販売する",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+DUBU42+2PEO+1I2SVM"
  }
];

document.addEventListener('DOMContentLoaded', () => {
  // Set Random Ad for A/B Testing
  const ad = ADS[Math.floor(Math.random() * ADS.length)];
  document.getElementById('ad-title').textContent = ad.title;
  document.getElementById('ad-desc').textContent = ad.desc;
  document.getElementById('ad-link').href = ad.url;

  // Load latest result if exists
  chrome.storage.local.get(['lastSelection'], (res) => {
    if (res.lastSelection) {
      showResults(res.lastSelection);
    }
  });

  document.getElementById('inspect-btn').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Inject content script if not already injected
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    // Inject css
    await chrome.scripting.insertCSS({
      target: { tabId: tab.id },
      files: ['content.css']
    });

    // Send start message
    chrome.tabs.sendMessage(tab.id, { action: "start_inspect" });
    window.close(); // Close popup
  });

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const targetId = e.target.getAttribute('data-target');
      const input = document.getElementById(targetId);
      input.select();
      
      try {
        await navigator.clipboard.writeText(input.value);
        const originalText = e.target.textContent;
        e.target.textContent = 'Copied!';
        e.target.classList.add('copied');
        setTimeout(() => {
          e.target.textContent = originalText;
          e.target.classList.remove('copied');
        }, 1500);
      } catch (err) {
        // Fallback for older environments
        document.execCommand('copy');
        e.target.textContent = 'Copied!';
      }
    });
  });
});

function showResults(data) {
  document.getElementById('results').classList.remove('hidden');
  document.getElementById('res-css').value = data.css;
  document.getElementById('res-xpath').value = data.xpath;
  document.getElementById('res-pw').value = `await page.locator('${data.css}').click();`;
  document.getElementById('res-pp').value = `await page.waitForSelector('${data.css}');\nawait page.click('${data.css}');`;
}
