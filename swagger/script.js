async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load ${url}: ${response.status}`);
  }

  return response.json();
}

window.onload = async () => {
  try {
    
    const endpointFiles = [
      'bck-acquisition_v1.0.1.json',
      'bck-cbc-enquiry_v1.0.1.json',
      'bck-documents-upload_v1.0.1.json',
      'sys-branch_v1.0.1.json',
      'sys-currency_v1.0.1.json',
      'sys-user_v1.0.1.json',
    ];

    const responses = await Promise.all(
      endpointFiles.map(file => fetchJson(`./endpoints/${file}`))
    );

    // Merge all endpoint files into one OpenAPI spec
    const mergedSpec = {
      openapi: '3.0.0',
      info: { title: 'API', version: '1.0.0' }, 
      servers: [{ url: 'https://jsonplaceholder.typicode.com' }], 
      tags: [], 
      paths: {}, 
      
      components: { 
        schemas: {},
        // CHANGE THIS BLOCK
        securitySchemes: {
          basicAuth: {
            type: 'http',
            scheme: 'basic', // 'basic' tells Swagger to ask for Username & Password
            description: 'Enter your Username and Password to authenticate.'
          }
        }
      },
      // CHANGE THIS TO MATCH THE NEW SCHEME
      security: [{ basicAuth: [] }] 
    };

    responses.forEach(fileData => {
      if (fileData.name) {
        mergedSpec.tags.push({
          name: fileData.name,
          description: fileData.description || ''
        });
      }
      if (fileData.paths) {
        mergedSpec.paths = { ...mergedSpec.paths, ...fileData.paths };
      }
      if (fileData.components) {
        mergedSpec.components = {
          ...mergedSpec.components,
          ...fileData.components,
          schemas: { ...mergedSpec.components.schemas, ...(fileData.components.schemas || {}) }
        };
      }
    });

    // Initialize Swagger UI
    window.ui = SwaggerUIBundle({
      spec: mergedSpec,
      dom_id: '#swagger-ui',
      deepLinking: false, 
      docExpansion: 'none',
      displayOperationId: false,
      persistAuthorization: true, 
      presets: [
        SwaggerUIBundle.presets.apis,
        SwaggerUIBundle.SwaggerUIStandalonePreset
      ],
      layout: 'BaseLayout'
    });

    // Show UI and hide loading
    document.getElementById('loading').style.display = 'none';
    document.getElementById('custom-swagger-wrapper').style.display = 'block'; 

    // Initialize search
    setupSearch();

    // --- ADD THIS NEW BLOCK ---
    // Wait 500ms for Swagger to finish rendering, then click everything open
    setTimeout(() => {
      // 1. Expand all Tag groups (Back Officer, System Documents, etc.)
      const tagButtons = document.querySelectorAll('.swagger-ui .opblock-tag');
      tagButtons.forEach(btn => {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        if (!isExpanded) btn.click(); // Click to open
      });

      // 2. Expand all Endpoints inside the tags
      setTimeout(() => {
        const endpointSummaries = document.querySelectorAll('.swagger-ui .opblock-summary');
        endpointSummaries.forEach(summary => {
          const opblock = summary.closest('.opblock');
          if (opblock && !opblock.classList.contains('is-open')) {
            summary.click(); // Click to open
          }
        });
      }, 200); // Wait another 200ms for the tags to finish expanding
    }, 500);
    // --------------------------

  } catch (error) {
    console.error('Failed to load docs', error);
    console.error('Failed to load docs', error);
    document.getElementById('loading').innerHTML = 
      '<span style="color:red;">❌ Error loading API documentation. Check your JSON files.</span>';
  }
};

// --- Search Logic ---
function setupSearch() {
  const searchBar = document.getElementById('search-bar');
  searchBar.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const blocks = document.querySelectorAll('.swagger-ui .opblock');
    const tags = document.querySelectorAll('.swagger-ui .opblock-tag-section');

    blocks.forEach(block => {
      const text = block.textContent.toLowerCase();
      block.style.display = text.includes(term) ? 'block' : 'none';
    });

    tags.forEach(tagSection => {
      const visibleBlocks = tagSection.querySelectorAll('.opblock[style="display: block;"]');
      tagSection.style.display = (term !== '' && visibleBlocks.length === 0) ? 'none' : 'block';
    });
  });
}