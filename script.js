document.addEventListener('DOMContentLoaded', function() {
    // 1. Initialize Quill Rich Text Editor
    var quill = new Quill('#editor', {
        theme: 'snow',
        modules: {
            toolbar: [
                [{ 'header': [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'align': [] }],
                ['clean'] // remove formatting button
            ]
        },
        placeholder: 'Start composing here... لکھنا شروع کریں'
    });

    // 2. DOM Elements
    const rtlBtn = document.getElementById('rtlBtn');
    const printBtn = document.getElementById('printBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const editorEl = document.querySelector('.ql-editor');
    const loadingOverlay = document.getElementById('loadingOverlay');

    // 3. Toggle RTL (Right-to-Left) for Urdu/Arabic support
    let isRtl = false;
    rtlBtn.addEventListener('click', () => {
        isRtl = !isRtl;
        if (isRtl) {
            editorEl.setAttribute('dir', 'rtl');
            quill.format('align', 'right');
            rtlBtn.classList.replace('btn-secondary', 'btn-primary');
        } else {
            editorEl.removeAttribute('dir');
            quill.format('align', 'left');
            rtlBtn.classList.replace('btn-primary', 'btn-secondary');
        }
    });

    // 4. Print Functionality
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // 5. Download PDF Functionality using html2pdf.js
    downloadBtn.addEventListener('click', () => {
        // Show loading overlay
        loadingOverlay.classList.add('active');

        const editorContainer = document.querySelector('.editor-container');
        const toolbar = document.querySelector('.ql-toolbar');
        
        // Save original styles to restore them later
        const origToolbarDisplay = toolbar.style.display;
        const origBoxShadow = editorContainer.style.boxShadow;
        const origBorderRadius = editorContainer.style.borderRadius;
        const origOverflow = editorEl.style.overflowY;

        // Temporarily adjust UI for perfect PDF capture
        toolbar.style.display = 'none'; // Hide toolbar
        editorContainer.style.boxShadow = 'none'; // Remove shadow
        editorContainer.style.borderRadius = '0'; // Remove rounded corners
        editorEl.style.overflowY = 'visible'; // Ensure no scrollbars clip the content

        // html2pdf configuration
        const opt = {
            margin:       0, // We already have padding in the editor
            filename:     'Document.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { 
                scale: 2, 
                useCORS: true, 
                scrollY: 0,
                windowWidth: document.documentElement.offsetWidth 
            },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        // Generate PDF directly from the visible DOM node
        html2pdf().set(opt).from(editorContainer).save().then(() => {
            // Restore styles
            toolbar.style.display = origToolbarDisplay;
            editorContainer.style.boxShadow = origBoxShadow;
            editorContainer.style.borderRadius = origBorderRadius;
            editorEl.style.overflowY = origOverflow;
            
            // Hide overlay
            loadingOverlay.classList.remove('active');
        }).catch(err => {
            console.error('PDF Generation Error:', err);
            
            // Restore styles on error too
            toolbar.style.display = origToolbarDisplay;
            editorContainer.style.boxShadow = origBoxShadow;
            editorContainer.style.borderRadius = origBorderRadius;
            editorEl.style.overflowY = origOverflow;
            
            loadingOverlay.classList.remove('active');
            alert('There was an error generating the PDF.');
        });
    });
});
