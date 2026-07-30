/* global KEEP */

function initPostShareHelper() {
  KEEP.utils.postShareHelper = {
    postShareHandle() {
      const shareButton = document.querySelector('.post-share-container .share-copy-btn')

      if (!shareButton || shareButton.dataset.copyInitialized === 'true') return

      const copyText = shareButton.querySelector('.share-copy-text')
      const copyStatus = shareButton.querySelector('.share-copy-status')
      const copyIcon = shareButton.querySelector('i')
      let resetTimer = null

      const fallbackCopy = (text) => {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const copied = document.execCommand('copy')
        textarea.remove()
        return copied
      }

      const copyPageUrl = async () => {
        const canonicalUrl =
          document.querySelector('link[rel="canonical"]')?.href || window.location.href
        const pageUrl = new URL(canonicalUrl)
        pageUrl.hash = ''

        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(pageUrl.href)
          return true
        }

        return fallbackCopy(pageUrl.href)
      }

      shareButton.addEventListener('click', async () => {
        let copied = false

        try {
          copied = await copyPageUrl()
        } catch (error) {
          copied = fallbackCopy(window.location.href.split('#')[0])
        }

        window.clearTimeout(resetTimer)

        if (copied) {
          shareButton.classList.add('copied')
          copyIcon.className = 'fa-solid fa-check'
          copyText.textContent = '链接已复制'
          copyStatus.textContent = '文章链接已复制到剪贴板'
        } else {
          copyIcon.className = 'fa-solid fa-xmark'
          copyText.textContent = '复制失败'
          copyStatus.textContent = '文章链接复制失败'
        }

        resetTimer = window.setTimeout(() => {
          shareButton.classList.remove('copied')
          copyIcon.className = 'fa-solid fa-share-nodes'
          copyText.textContent = '分享'
          copyStatus.textContent = ''
        }, 2000)
      })

      shareButton.dataset.copyInitialized = 'true'
    }
  }

  if (KEEP.theme_config.post?.share === true) {
    KEEP.utils.postShareHelper.postShareHandle()
  }
}

if (KEEP.theme_config.pjax?.enable === true && KEEP.utils) {
  initPostShareHelper()
} else {
  window.addEventListener('DOMContentLoaded', initPostShareHelper)
}
