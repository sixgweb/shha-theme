var fixMainNav = (mainNav, mainNavHeight) => {
    if (!mainNavHeight) {
        return;
    }

    if (window.scrollY > mainNavHeight + 20) {
        mainNav.classList.add('fixed-top', 'animate__slideInDown');
        document.body.style.paddingTop = mainNavHeight + 20 + 'px';
    } else {
        mainNav.classList.remove('fixed-top', 'animate__slideInDown');
        document.body.style.paddingTop = '0';
    }

};

var fixBanner = () => {
    let carousels = document.querySelectorAll('.carousel');
    if (!carousels) {
        return;
    }

    carousels.forEach((carousel) => {
        let items = carousel.querySelectorAll('.carousel-item');
        let height = 0;

        items.forEach((item) => {
            if (item.clientHeight == 0) {
                item.style.display = 'block';
            }

            item.querySelectorAll('.carousel-content').forEach((content) => {
                height = content.clientHeight > height ? content.clientHeight : height;
                if (content.previousElementSibling) {
                    let sib = content.previousElementSibling;
                    let mt = content.clientHeight > sib.clientHeight
                        ? sib.clientHeight
                        : content.clientHeight;

                    sib.addEventListener('load', () => {
                        fixBanner();
                    });
                    content.style.marginTop = '-' + (mt - 0.25) + 'px';
                }
            });

            height = item.clientHeight > height ? item.clientHeight : height;
            item.style.display = null;
        });

        items.forEach((item) => {
            item.style.minHeight = height + 'px';
        });
    });
};

var fixDropdowns = () => {
    let dropdowns = document.querySelectorAll('.dropdown-toggle');
    dropdowns.forEach((dropdown) => {
        dropdown.addEventListener('shown.bs.dropdown', function (e) {
            var el = this.nextElementSibling;
            el.style.display = el.style.display == 'block' ? 'none' : 'block';
        })
    })
};

var animateObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        let animateClass = 'animate__' + entry.target.dataset.animate;
        if (entry.intersectionRatio > 0) {
            entry.target.classList.remove('invisible');
            entry.target.classList.add('animate__animated', animateClass);
            animateObserver.unobserve(entry.target);
        } else {
            entry.target.classList.add('invisible');
            entry.target.classList.remove('animate__animated', animateClass);
        }
    })
}, { threshold: 1.0 });

var fileUploadObserver = (mutationList, observer) => {
    for (const mutation of mutationList) {
        if (mutation.type === "childList") {
            preventFileListClick();
        }
    }
}

var formatPhoneNumber = (val) => {
    var cleaned = ('' + val).replace(/\D/g, '');
    var match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        return '(' + match[1] + ') ' + match[2] + '-' + match[3];
    }
    return null;
}

var preventFileListClick = () => {
    let fileContainer = document.querySelectorAll('.file-data-container-inner');
    let fileUploads = document.querySelectorAll('.field-fileupload');
    fileContainer.forEach((fileContainer) => {
        fileContainer.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            return false;
        });
    });
    fileUploads.forEach((fileUpload) => {
        var mutationObserver = new MutationObserver(fileUploadObserver)

        // have the observer observe for changes in children
        mutationObserver.observe(fileUpload, { childList: true, subtree: true })
    });
}

addEventListener('page:load', function () {
    let mainNav = document.getElementById('mainNav');
    let mainNavHeight = mainNav ? mainNav.offsetHeight : null;
    let animateElements = document.querySelectorAll('[data-animate]');
    let phoneElements = document.querySelectorAll('[data-format="phone"]');

    preventFileListClick();
    //fixMainNav(mainNav, mainNavHeight);
    fixBanner();

    window.addEventListener('scroll', () => {
        //fixMainNav(mainNav, mainNavHeight);
    });

    window.addEventListener('resize', (event) => {
        fixBanner();
    });

    animateElements.forEach(element => {
        element.classList.add('invisible');
        animateObserver.observe(element);
    });

    phoneElements.forEach(element => {
        element.oninput = (e) => {
            let formatted = formatPhoneNumber(e.target.value);
            if (formatted) {
                e.target.value = formatted;
            }
        }
    });

    let $bs = bootstrap;
    var CLASS_NAME = 'has-child-dropdown-show';
    $bs.Dropdown.prototype.toggle = function (_orginal) {
        return function () {
            document.querySelectorAll('.' + CLASS_NAME).forEach(function (e) {
                e.classList.remove(CLASS_NAME);
            });
            if (this._element.closest('.dropdown')) {
                let dd = this._element.closest('.dropdown').parentNode.closest('.dropdown');
                for (; dd && dd !== document; dd = dd.parentNode.closest('.dropdown')) {
                    dd.classList.add(CLASS_NAME);
                }
            }
            return _orginal.call(this);
        }
    }($bs.Dropdown.prototype.toggle);

    document.querySelectorAll('.dropdown').forEach(function (dd) {
        dd.addEventListener('hide.bs.dropdown', function (e) {
            if (this.classList.contains(CLASS_NAME)) {
                this.classList.remove(CLASS_NAME);
                e.preventDefault();
            }
            e.stopPropagation();
        });
    });
});