let currentPage = null

function setPage(page) {
    currentPage = page
}

function getPage() {
    return currentPage
}

module.exports = {
    setPage,
    getPage
}