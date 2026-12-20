/* AI/ML engineer roadmap — curriculum data (source: AI_ML_engineer_roadmap_8-week_and_4-week_plan, 19 Dec 2026).
   Weekly themes, ship-by-Sunday items, interview prep and open-source actions come from that document.
   The Mon–Fri topic breakdown, the daily build steps and every resource link were added when this site was built.
   Resource tuple: [title, url, kind, checked]  kind: video | course | doc | practice   checked: 1 = confirmed by a web search while building, 0 = official page, not opened */
const R = (t,u,k,c=0)=>({t,u,k,c});
const L = {
 py4e:R('Python for Everybody (freeCodeCamp, 14 h video)','https://www.freecodecamp.org/news/python-for-everybody/','video',1),
 kPy:R('Kaggle Learn: Python','https://www.kaggle.com/learn/python','course'),
 numpy:R('NumPy quickstart','https://numpy.org/doc/stable/user/quickstart.html','doc'),
 numpyB:R('NumPy: broadcasting','https://numpy.org/doc/stable/user/basics.broadcasting.html','doc'),
 kPandas:R('Kaggle Learn: Pandas','https://www.kaggle.com/learn/pandas','course'),
 pd10:R('Pandas: 10 minutes to pandas','https://pandas.pydata.org/docs/user_guide/10min.html','doc'),
 mpl:R('Matplotlib: quick start guide','https://matplotlib.org/stable/users/explain/quick_start.html','doc'),
 kViz:R('Kaggle Learn: Data Visualization','https://www.kaggle.com/learn/data-visualization','course'),
 la3b1b:R('3Blue1Brown: Essence of Linear Algebra','https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab','video',1),
 khanProb:R('Khan Academy: Statistics and probability','https://www.khanacademy.org/math/statistics-probability','course'),
 statquest:R('StatQuest (YouTube channel)','https://www.youtube.com/@statquest','video'),
 kIntroML:R('Kaggle Learn: Intro to Machine Learning','https://www.kaggle.com/learn/intro-to-machine-learning','course'),
 kInterML:R('Kaggle Learn: Intermediate Machine Learning','https://www.kaggle.com/learn/intermediate-machine-learning','course'),
 kFE:R('Kaggle Learn: Feature Engineering','https://www.kaggle.com/learn/feature-engineering','course'),
 skLinear:R('scikit-learn: linear models','https://scikit-learn.org/stable/modules/linear_model.html','doc'),
 skTree:R('scikit-learn: decision trees','https://scikit-learn.org/stable/modules/tree.html','doc'),
 skEns:R('scikit-learn: ensembles (random forest, boosting)','https://scikit-learn.org/stable/modules/ensemble.html','doc'),
 xgb:R('XGBoost: introduction to boosted trees','https://xgboost.readthedocs.io/en/stable/tutorials/model.html','doc'),
 skMetrics:R('scikit-learn: model evaluation and metrics','https://scikit-learn.org/stable/modules/model_evaluation.html','doc'),
 skCV:R('scikit-learn: cross-validation','https://scikit-learn.org/stable/modules/cross_validation.html','doc'),
 skPit:R('scikit-learn: common pitfalls (data leakage)','https://scikit-learn.org/stable/common_pitfalls.html','doc'),
 mlcc:R('Google Machine Learning Crash Course','https://developers.google.com/machine-learning/crash-course','course'),
 ptBasics:R('PyTorch: learn the basics','https://pytorch.org/tutorials/beginner/basics/intro.html','doc'),
 ptAuto:R('PyTorch: autograd tutorial','https://pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html','doc'),
 ptCifar:R('PyTorch: train a classifier on CIFAR-10','https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html','doc'),
 nn3b1b:R('3Blue1Brown: Neural networks (video series)','https://3blue1brown.com/lessons/neural-networks','video',1),
 zth:R('Karpathy: Neural Networks, Zero to Hero (micrograd first)','https://karpathy.ai/zero-to-hero.html','video',1),
 zthList:R('Karpathy: Zero to Hero (YouTube playlist)','https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ','video',1),
 d2l:R('Dive into Deep Learning (free book)','https://d2l.ai/','doc'),
 fastai:R('fast.ai: Practical Deep Learning','https://course.fast.ai/','course',1),
 hfLLM:R('Hugging Face LLM course','https://huggingface.co/learn/llm-course/chapter1/1','course',1),
 hfTok:R('Hugging Face: tokenizers and BPE (LLM course ch. 6)','https://huggingface.co/learn/llm-course/chapter6/1','course'),
 hfFT:R('Hugging Face: fine-tuning a pretrained model (ch. 3)','https://huggingface.co/learn/llm-course/chapter3/1','course'),
 attn3b1b:R('3Blue1Brown: Attention in transformers (video)','https://www.youtube.com/watch?v=eMlx5fFNoYc','video',1),
 attn3b1bP:R('3Blue1Brown: Attention in transformers (page)','https://www.3blue1brown.com/lessons/attention','video',1),
 illTrans:R('The Illustrated Transformer (Jay Alammar)','https://jalammar.github.io/illustrated-transformer/','doc'),
 attnPaper:R('Attention Is All You Need (paper)','https://arxiv.org/abs/1706.03762','doc'),
 gpt:R('Karpathy: Let’s build GPT from scratch (video)','https://www.youtube.com/watch?v=kCc8FmEb1nY','video',1),
 llamaDocs:R('LlamaIndex: starter tutorial','https://docs.llamaindex.ai/en/stable/getting_started/starter_example/','doc'),
 llamaRag:R('LlamaIndex: building a RAG pipeline','https://docs.llamaindex.ai/en/stable/understanding/rag/','doc'),
 qdAcademy:R('Qdrant Academy (free courses)','https://qdrant.tech/course/','course',1),
 qdEss:R('Qdrant Essentials course','https://qdrant.tech/course/essentials/','course',1),
 qdQuick:R('Qdrant quickstart','https://qdrant.tech/documentation/quickstart/','doc'),
 qdHybrid:R('Qdrant: hybrid search article','https://qdrant.tech/articles/hybrid-search/','doc',1),
 qdTut:R('Qdrant tutorials','https://qdrant.tech/documentation/tutorials-lp-overview/','doc',1),
 fastapi:R('FastAPI tutorial (official)','https://fastapi.tiangolo.com/tutorial/','doc'),
 ragas:R('Ragas documentation (use the version you install)','https://docs.ragas.io/','doc',1),
 langsmith:R('LangSmith: tracing quickstart','https://docs.smith.langchain.com/','doc'),
 anthPrompt:R('Anthropic: prompt engineering overview','https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview','doc'),
 anthTool:R('Anthropic: tool use overview','https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview','doc'),
 lgAcademy:R('LangChain Academy: Introduction to LangGraph (free)','https://academy.langchain.com/courses/intro-to-langgraph','course',1),
 lgDocs:R('LangGraph documentation','https://langchain-ai.github.io/langgraph/','doc'),
 mcpPy:R('MCP: build a server in Python','https://modelcontextprotocol.io/docs/first-server/python','doc',1),
 mcpSdk:R('MCP Python SDK (GitHub)','https://github.com/modelcontextprotocol/python-sdk','doc'),
 owasp:R('OWASP Top 10 for LLM applications','https://genai.owasp.org/llm-top-10/','doc'),
 dlai:R('DeepLearning.AI short courses (free)','https://www.deeplearning.ai/short-courses/','course'),
 dockerStart:R('Docker: get started','https://docs.docker.com/get-started/','doc'),
 compose:R('Docker Compose: overview','https://docs.docker.com/compose/','doc'),
 ollama:R('Ollama (GitHub, quickstart in README)','https://github.com/ollama/ollama','doc'),
 gha:R('GitHub Actions: quickstart','https://docs.github.com/en/actions/writing-workflows/quickstart','doc'),
 peft:R('Hugging Face PEFT documentation (LoRA)','https://huggingface.co/docs/peft/index','doc'),
 mlflow:R('MLflow documentation','https://mlflow.org/docs/latest/index.html','doc'),
 proGit:R('Pro Git book','https://git-scm.com/book/en/v2','doc'),
 ossGuide:R('Open Source Guides: how to contribute','https://opensource.guide/how-to-contribute/','doc'),
 firstC:R('first-contributions (practice PR)','https://github.com/firstcontributions/first-contributions','practice'),
 ibix:R('IndiaBix aptitude practice','https://www.indiabix.com/aptitude/questions-and-answers/','practice'),
 prep:R('PrepInsta aptitude practice','https://prepinsta.com/','practice'),
 lc:R('LeetCode problem set','https://leetcode.com/problemset/','practice'),
 neet:R('NeetCode roadmap','https://neetcode.io/roadmap','practice')
};

// Each day: topic (Learn block, 80 min), resources, build step (100 min), interview questions (30 min, answer aloud)
const CURRICULUM = [
 {n:1,theme:'Python for ML, NumPy, Pandas, vectors and probability',ship:'`ml-foundations` repo with an exploratory notebook on a Kaggle dataset (README with 3 insights).',interviewPrep:'Python basics, mean/variance, Bayes theorem.',oss:'Pick and star 5 target repos; read each CONTRIBUTING.md.',
  days:[
  {topic:'Python for ML: functions, comprehensions, virtual environments, type hints',res:[L.py4e,L.kPy],build:'Create the `ml-foundations` repo (pyproject.toml, src/, notebooks/). Write 10 small Python utilities for data work and commit them.',q:['What is the difference between a list, tuple, set and dict?','What does a list comprehension do and when is it unreadable?','What is a generator and why use one for big data?','Explain mutable vs immutable with an example.','What is a virtual environment and why use one?']},
  {topic:'NumPy: arrays, vectorisation, broadcasting',res:[L.numpy,L.numpyB],build:'Re-implement mean, variance, standard deviation and dot product in NumPy and compare with the built-ins. Add tests.',q:['Why is NumPy faster than a Python loop?','Explain broadcasting with a shape example.','What is the difference between a view and a copy?','What is the shape of (3,1) + (1,4)?','How do you compute the mean of each column?']},
  {topic:'Pandas: DataFrames, cleaning, groupby, merge',res:[L.kPandas,L.pd10],build:'Pick a Kaggle dataset. Load it, check missing values and dtypes, and write a cleaning function with a short log of what you changed.',q:['How do you handle missing values and when do you drop them?','What is the difference between loc and iloc?','Explain groupby with an example.','Inner vs left join in pandas?','How do you find duplicate rows?']},
  {topic:'Matplotlib and Seaborn: exploratory data analysis',res:[L.mpl,L.kViz],build:'Add 6 labelled plots to the notebook (distributions, correlations, one outlier check). Write 3 insights in plain English.',q:['Which plot for a distribution? For a relationship? For categories?','What does a box plot show?','How do you spot an outlier?','What is correlation and why is it not causation?','What makes a chart misleading?']},
  {topic:'Vectors, matrices and probability basics',res:[L.la3b1b,L.khanProb,L.statquest],build:'Write a notebook section that shows dot product, matrix multiply and Bayes on a small worked example with NumPy. Teach it back in 90 seconds.',q:['What is a dot product and what does it measure?','What is the mean and variance of a distribution?','State Bayes theorem and use it on a simple case.','What is a normal distribution?','What is conditional probability?']}
 ],math:'Math just in time: only vectors, matrices, mean/variance and Bayes this week.'},
 {n:2,theme:'Classical ML: scikit-learn, metrics, cross-validation, leakage',ship:'End-to-end tabular model (train, tune, evaluate) with a results table in the README.',interviewPrep:'Bias-variance, precision vs recall, L1 vs L2, class imbalance.',oss:'First docs or typo pull request.',
  days:[
  {topic:'ML workflow, linear and logistic regression',res:[L.kIntroML,L.skLinear,L.mlcc],build:'Choose the tabular dataset for the week. Split train/test and fit a baseline linear or logistic model. Record the baseline score.',q:['What is the ML workflow from data to deployment?','How does linear regression find its line?','Why is logistic regression a classifier?','What is overfitting?','What does the train/test split protect against?']},
  {topic:'Decision trees, random forest, XGBoost',res:[L.skTree,L.skEns,L.xgb],build:'Train a decision tree, a random forest and an XGBoost model on the same split. Add all three scores to a results table.',q:['How does a decision tree choose a split?','Random forest vs a single tree?','Bagging vs boosting?','Why does boosting overfit if you train too long?','Which features matter and how do you check?']},
  {topic:'Metrics: accuracy, precision, recall, F1, ROC-AUC, imbalance',res:[L.skMetrics,L.statquest],build:'Add a confusion matrix, precision, recall, F1 and ROC-AUC to the notebook. Test class weights or resampling if the data is imbalanced.',q:['Precision vs recall: when does each matter?','Why is accuracy bad on imbalanced data?','What does ROC-AUC mean?','How do you handle class imbalance?','What is a confusion matrix?']},
  {topic:'Cross-validation, pipelines and data leakage',res:[L.skCV,L.skPit],build:'Wrap preprocessing and the model in a scikit-learn Pipeline. Run 5-fold cross-validation and write down one leakage risk you avoided.',q:['What is k-fold cross-validation and why use it?','What is data leakage? Give an example.','Why fit the scaler on the training set only?','What is a hold-out set vs a validation set?','What is stratified splitting?']},
  {topic:'Regularisation (L1/L2), bias-variance, feature engineering',res:[L.kInterML,L.kFE,L.mlcc],build:'Tune hyperparameters with grid or random search. Add 2 engineered features and report the before/after score in the README table.',q:['Bias vs variance in plain words?','L1 vs L2: what changes in the weights?','What does regularisation strength do?','How do you pick hyperparameters?','Name two useful feature-engineering ideas.']}
 ],math:'Math just in time: loss functions and the intuition behind L1/L2.'},
 {n:3,theme:'Deep learning with PyTorch: backprop, MLP, CNN',ship:'A NumPy neural net from scratch plus a CIFAR-10 CNN with training curves.',interviewPrep:'Backpropagation, vanishing gradients, optimizers, dropout, batch norm.',oss:'Reproduce a bug in a target repo and post an issue.',
  days:[
  {topic:'PyTorch tensors and autograd',res:[L.ptBasics,L.ptAuto],build:'Create `deep-learning/` in the repo. Write tensor exercises and show autograd computing a gradient you also derive by hand.',q:['What is a tensor?','What does autograd do?','What is a computation graph?','Why call optimizer.zero_grad()?','CPU vs GPU tensors?']},
  {topic:'Backpropagation by hand (micrograd)',res:[L.zth,L.nn3b1b],build:'Build a tiny scalar autograd engine or a 2-layer NumPy network with manual forward and backward passes. Check gradients numerically.',q:['Explain backpropagation in two minutes.','What is the chain rule doing here?','What is a vanishing gradient and how is it reduced?','What is an activation function and why is it needed?','What is a loss function?']},
  {topic:'MLP training loop, optimizers, learning rate',res:[L.ptBasics,L.d2l],build:'Train the NumPy net on a toy dataset, then the same MLP in PyTorch. Plot the loss curve for each.',q:['SGD vs Adam?','What happens if the learning rate is too high or too low?','What is a batch and an epoch?','What is overfitting in a neural network?','What is weight initialisation for?']},
  {topic:'CNN basics: convolution, pooling, padding',res:[L.ptCifar,L.d2l],build:'Write a small CNN class in PyTorch and print the tensor shape after each layer. Explain each shape change in comments.',q:['What does a convolution do?','Why use pooling?','How many parameters does a conv layer have?','Why CNNs for images and not MLPs?','What is a receptive field?']},
  {topic:'Train on CIFAR-10: dropout, batch norm, augmentation',res:[L.ptCifar,L.fastai],build:'Train the CNN on CIFAR-10 with dropout and batch norm. Log accuracy per epoch and save the training-curve plot to the README.',q:['What does dropout do at train vs test time?','What does batch norm fix?','What is data augmentation?','How do you read a train/validation loss gap?','What is early stopping?']}
 ],math:'Math just in time: chain rule and gradient intuition. Heavy week: backprop by hand is the point, do not skip it.'},
 {n:4,theme:'Transformers and LLM internals, Hugging Face',ship:'A small sentiment fine-tune with Hugging Face plus a mini GPT from scratch.',interviewPrep:'Attention math, BERT vs GPT, positional encoding, BPE tokenization.',oss:'Hugging Face docs or example pull request.',
  days:[
  {topic:'Tokenization and BPE',res:[L.hfTok,L.zth],build:'Write a tiny byte-pair-encoding tokenizer in Python. Compare its output with a Hugging Face tokenizer on 5 sentences.',q:['Why do LLMs use tokens, not words?','How does BPE build its vocabulary?','What happens with out-of-vocabulary words?','Why do token counts matter for cost and context?','Tokenizer differences between models?']},
  {topic:'Embeddings and similarity',res:[L.hfLLM,L.dlai],build:'Embed 50 short texts with a sentence-embedding model. Write a function for cosine similarity and show 3 nearest-neighbour queries.',q:['What is an embedding?','Cosine similarity vs dot product?','Why normalise vectors?','How are word and sentence embeddings different?','What does a good embedding capture?']},
  {topic:'Self-attention: Q, K, V',res:[L.attn3b1b,L.attn3b1bP,L.illTrans],build:'Implement single-head self-attention in PyTorch from the formula softmax(QKᵀ/√d_k)V. Write the formula from memory in the notebook.',q:['Write the attention formula and say what each part does.','Why divide by √d_k?','What is multi-head attention for?','What is masking in decoder attention?','What is the cost of attention in sequence length?']},
  {topic:'The Transformer block and a mini GPT',res:[L.gpt,L.attnPaper,L.zthList],build:'Following the video, build a character-level mini GPT. Train it on a small text and save sample output to the README.',q:['Encoder vs decoder vs encoder-decoder?','BERT vs GPT?','What is positional encoding and why is it needed?','What are residual connections and layer norm for?','What is the KV cache?']},
  {topic:'Hugging Face: fine-tune a small sentiment model',res:[L.hfFT,L.hfLLM],build:'Fine-tune a small pretrained model on a sentiment dataset with the Trainer API. Compare accuracy before and after in a table.',q:['Pre-training vs fine-tuning?','What is transfer learning?','What is a learning-rate warm-up?','Why use a small model first?','How do you detect overfitting in fine-tuning?']}
 ],math:'Math just in time: softmax, matrix shapes and the attention formula.'},
 {n:5,theme:'RAG: embeddings, Qdrant, LlamaIndex, hybrid search',ship:'`rag-assistant` v2 on Qdrant with a FastAPI endpoint and a README architecture diagram.',interviewPrep:'RAG pipeline, chunk size, cosine similarity, HNSW.',oss:'Pull request to LlamaIndex or the Qdrant Python client (docs or example).',
  days:[
  {topic:'RAG pipeline overview and chunking',res:[L.llamaRag,L.dlai],build:'Write the v2 design note in the repo: ingest, chunk, embed, store, retrieve, generate. Implement 2 chunking strategies and compare them on 5 questions.',q:['Explain the RAG pipeline end to end.','How do you choose chunk size and overlap?','RAG vs fine-tuning: when each?','What are common RAG failures?','Why cite sources in answers?']},
  {topic:'Vector databases, ANN and HNSW',res:[L.qdAcademy,L.qdEss],build:'Start a local Qdrant (Docker). Create a collection and insert your embedded chunks with metadata payloads.',q:['What is a vector database for?','Explain HNSW in simple terms.','Exact vs approximate nearest neighbour?','What is a payload filter?','What is recall vs speed in ANN?']},
  {topic:'LlamaIndex with Qdrant: ingest and query',res:[L.llamaDocs,L.qdQuick,L.qdTut],build:'Wire LlamaIndex to Qdrant: ingest your documents, then query with sources. Save 10 sample Q&A runs.',q:['What does LlamaIndex add over raw API calls?','What is a retriever vs a query engine?','How do you pass context to the model?','How do you update the index when documents change?','What is metadata filtering?']},
  {topic:'Hybrid search and reranking',res:[L.qdHybrid,L.qdAcademy],build:'Add keyword (BM25 or sparse) plus dense hybrid search and a reranker step. Record top-k hit quality before and after.',q:['Why combine keyword and vector search?','What does a reranker do?','What is reciprocal rank fusion?','Top-k choice trade-offs?','When does dense search fail?']},
  {topic:'Serve it: FastAPI endpoint',res:[L.fastapi],build:'Expose `/ask` with FastAPI (request and response models, error handling). Add a minimal test and the architecture diagram to the README.',q:['What is a REST endpoint?','Why use Pydantic models?','How do you handle streaming responses?','How do you keep API keys safe?','How do you test an API?']}
 ],math:''},
 {n:6,theme:'Evals: Ragas, LangSmith tracing, golden dataset, LLM-as-judge',ship:'Eval report on `rag-assistant`: 30–50 questions with before/after numbers in the README.',interviewPrep:'How to evaluate an LLM app, hallucination, faithfulness.',oss:'Pull request adding an example or docs to an eval library (Ragas).',
  days:[
  {topic:'Why evals: golden datasets and metrics that matter',res:[L.dlai,L.anthPrompt],build:'Write 30–50 questions with reference answers and source pages (the golden set) as a JSONL file in `evals/`.',q:['How do you evaluate an LLM app?','What is a golden dataset?','Offline vs online evaluation?','What is the difference between a metric and a benchmark?','Why are vibes not enough?']},
  {topic:'Ragas: faithfulness, answer relevancy, context precision/recall',res:[L.ragas],build:'Run Ragas on the golden set. Pin the library version in pyproject.toml because the API has changed between releases. Save scores to a file.',q:['What does faithfulness measure?','Context precision vs context recall?','What is answer relevancy?','Limits of automatic metrics?','How do you read a score drop?']},
  {topic:'LangSmith tracing and debugging',res:[L.langsmith],build:'Add tracing to the pipeline. Find 3 failing questions in the traces and write down the cause of each.',q:['What is tracing and why does it help?','What is a span?','How do you find the step that failed?','What do you log for cost and latency?','What is a regression test for prompts?']},
  {topic:'LLM-as-judge and its pitfalls',res:[L.anthPrompt,L.dlai],build:'Write a judge prompt with a rubric. Compare its scores with your own scores on 10 answers and note where they disagree.',q:['What is LLM-as-judge?','What biases do judges have?','How do you validate a judge?','Pairwise vs rubric scoring?','When must a human review?']},
  {topic:'Hallucination, groundedness and the improvement loop',res:[L.ragas,L.anthPrompt],build:'Change one thing (chunking, reranker, prompt), re-run the evals, and write the before/after table. Draft the eval report.',q:['What is hallucination and how do you reduce it?','What is groundedness?','How do you tell a retrieval error from a generation error?','What do you do with a failing eval?','How do you present eval results?']}
 ],math:''},
 {n:7,theme:'Agents: LangGraph, tool calling, MCP servers',ship:'Envoy rebuilt as a LangGraph agent with an MCP tool server, traced in LangSmith.',interviewPrep:'ReAct, tool calling, agent failure modes, prompt injection.',oss:'Pull request to an MCP server repo or a LangGraph example.',
  days:[
  {topic:'Tool calling and the ReAct loop',res:[L.anthTool,L.lgAcademy],build:'Write 3 plain Python tools (for example search mail, label, draft). Call them through the model API with a simple loop before using any framework.',q:['What is tool calling?','Explain the ReAct pattern.','What is the difference between an agent and a workflow?','How do you validate tool arguments?','What can go wrong in a loop?']},
  {topic:'LangGraph: state, nodes, edges',res:[L.lgAcademy,L.lgDocs],build:'Rebuild the loop as a LangGraph graph with typed state, a model node and a tool node. Add a max-steps guard.',q:['Why a graph instead of a loop?','What is state in LangGraph?','What is a conditional edge?','How do you persist state?','How do you stop runaway loops?']},
  {topic:'Human approval and checkpoints',res:[L.lgDocs,L.lgAcademy],build:'Add a human-approval interrupt before any action that changes the mailbox (send, delete, label). Test approve and reject paths.',q:['Why use human-in-the-loop?','Which actions need approval?','What is a checkpoint?','How do you resume after an interrupt?','What is an audit log for?']},
  {topic:'MCP servers',res:[L.mcpPy,L.mcpSdk],build:'Move the mail tools into an MCP server. Connect the LangGraph agent to it and log each tool call.',q:['What is MCP and what problem does it solve?','Tools vs resources vs prompts in MCP?','stdio vs HTTP transport?','How do you secure an MCP server?','MCP vs plain function calling?']},
  {topic:'Prompt injection and agent failure modes',res:[L.owasp,L.anthPrompt],build:'Write 5 prompt-injection test emails. Run the agent against them, record what happened and add one defence.',q:['What is prompt injection (direct vs indirect)?','How do you reduce it?','What is least privilege for tools?','Name 3 agent failure modes.','How do you evaluate an agent?']}
 ],math:''},
 {n:8,theme:'Serving and MLOps: FastAPI, Docker, Ollama, CI, LoRA',ship:'Dockerized service (`docker compose up`) with CI and a live demo link; DevMate-finetuning documented.',interviewPrep:'Three mock interviews and the system-design prompt: design a RAG chatbot.',oss:'Respond to every review comment and start the next pull request.',
  days:[
  {topic:'Docker for ML services',res:[L.dockerStart],build:'Write a Dockerfile for the FastAPI service (slim base, pinned requirements, non-root user). Build and run it locally.',q:['Image vs container?','Why pin dependencies?','What is a multi-stage build?','How do you keep image size small?','How do you pass secrets?']},
  {topic:'Docker Compose and a clean serving layer',res:[L.compose,L.fastapi],build:'Add docker-compose.yml with the API and Qdrant, a health endpoint and environment config. `docker compose up` must work from a fresh clone.',q:['What does docker compose do?','How do containers talk to each other?','What is a health check?','How do you persist vector data?','Config vs code?']},
  {topic:'Local models with Ollama',res:[L.ollama],build:'Add an Ollama backend option so the service can run with a local model. Compare latency and quality with the API model on 10 questions.',q:['Why run a model locally?','Quantisation: what is the trade-off?','What limits local inference speed?','Local vs hosted: how to choose?','What is latency vs throughput?']},
  {topic:'GitHub Actions CI',res:[L.gha],build:'Create .github/workflows/ci.yml: install, lint, run tests, build the image. Add the status badge to the README.',q:['What does CI give you?','What goes in a ML project test suite?','How do you cache dependencies in CI?','What is a workflow trigger?','How do you handle secrets in CI?']},
  {topic:'LoRA concepts and documenting DevMate-finetuning',res:[L.peft,L.hfLLM],build:'Write the DevMate-finetuning README: what you trained, with what data, the LoRA settings, the evaluation and how to reproduce it.',q:['What is LoRA and why is it cheap?','LoRA vs full fine-tuning?','What is QLoRA?','What do rank and alpha control?','How do you evaluate a fine-tune?']}
 ],math:'Crowded week: if Docker or CI runs late, keep LoRA at concept level and finish the live demo first.'}
];

// Aptitude topic by week-pair and weekday (0 = Monday)
const APTITUDE = [
 {weeks:[1,2],days:['Percentages','Ratios and averages','Profit and loss','Number and letter series, coding-decoding','Reading comprehension']},
 {weeks:[3,4],days:['Time and work','Time, speed and distance','Mixtures and alligation','Blood relations, directions, syllogisms','Sentence correction and vocabulary']},
 {weeks:[5,6],days:['Permutations and combinations','Probability','Seating arrangements','Logical puzzles','Data interpretation']},
 {weeks:[7,8],days:['Mixed timed set 1','Mixed timed set 2','Mixed timed set 3','Mixed timed set 4','Mixed timed set 5']}
];
const aptitudeTopic = (week,d)=>{const g=APTITUDE.find(a=>a.weeks.includes(week));return g?g.days[d]:'Mixed timed set'};

const LAYERS = [
 ['1 · Languages','Python (functions, classes, generators, decorators, typing, venv) · SQL · Git · Bash','Master'],
 ['2 · Math','Linear algebra · calculus · probability · statistics · gradient descent (just in time)','Working'],
 ['3 · Data stack','NumPy · Pandas · Matplotlib · Kaggle notebooks','Master'],
 ['4 · Classical ML','Regression · trees · forests · boosting · SVM · kNN · k-means · PCA · metrics · leakage','Master'],
 ['5 · Deep learning','PyTorch · backprop · activations · optimizers · dropout · batch norm · CNN · RNN/LSTM','Master'],
 ['6 · Transformers and LLMs','BPE · embeddings · attention · BERT vs GPT · LoRA/QLoRA · RLHF/DPO · sampling','Working'],
 ['7 · LLM apps','Prompting · structured output · RAG · agents · tool calling · MCP · guardrails · prompt injection','Master'],
 ['8 · Evals','Ragas · LangSmith · golden datasets · LLM-as-judge','Master'],
 ['9 · Serving and MLOps','FastAPI · Docker · Ollama · vLLM · GitHub Actions · MLflow · quantization · drift','Working'],
 ['10 · Vision and others','Transfer learning · object detection basics · recommenders · time series (torchvision, OpenCV)','Concept']
];

const OSS_REPOS = [
 ['scikit-learn/scikit-learn','Classical ML library','https://github.com/scikit-learn/scikit-learn'],
 ['huggingface/transformers','Models and training','https://github.com/huggingface/transformers'],
 ['huggingface/datasets','Datasets library','https://github.com/huggingface/datasets'],
 ['run-llama/llama_index','RAG framework','https://github.com/run-llama/llama_index'],
 ['qdrant/qdrant-client','Vector DB Python client','https://github.com/qdrant/qdrant-client'],
 ['explodinggradients/ragas','LLM evaluation','https://github.com/explodinggradients/ragas'],
 ['langchain-ai/langgraph','Agent graphs','https://github.com/langchain-ai/langgraph'],
 ['modelcontextprotocol','MCP servers and SDKs','https://github.com/modelcontextprotocol']
];
const OSS_SEARCH = 'https://github.com/search?q=label%3A%22good+first+issue%22+language%3APython+topic%3Amachine-learning+is%3Aopen+no%3Aassignee&type=issues';
const OSS_LADDER = [['Weeks 2–3','Docs and typos','Fix a typo, a broken link or a missing docstring.'],['Weeks 3–5','Issues','Reproduce a bug, post a clear report, help triage.'],['Weeks 5–8','Code','Small fix or an example with tests. Comment on the issue first.']];
const OSS_RULES = ['Read CONTRIBUTING.md before anything else.','Comment on the issue and wait for a go-ahead.','Keep pull requests small and focused.','Answer review comments within 24 hours.','Do not submit bulk AI-generated changes.','Goal: 3 merged pull requests by week 8.'];
const OSS_GH = ['gh repo fork OWNER/REPO --clone','cd REPO && git checkout -b fix/short-description','# make the change, run the project tests','git commit -am "docs: fix typo in installation guide"','git push -u origin HEAD','gh pr create --fill'];

const APT_PRACTICE = [L.ibix,L.prep];
const QUESTION_BANK = [
 ['Classical ML','Bias-variance trade-off · precision vs recall · L1 vs L2 · class imbalance · leakage'],
 ['Deep learning','Backprop · vanishing gradients · optimizers · dropout · batch norm'],
 ['Transformers and LLMs','Attention formula softmax(QKᵀ/√d_k)V (from memory) · BERT vs GPT · positional encoding · BPE'],
 ['RAG','Pipeline · chunk size · cosine similarity · HNSW · hybrid search'],
 ['Evals','Evaluating an LLM app · hallucination · faithfulness · LLM-as-judge'],
 ['Agents and MCP','ReAct · tool calling · failure modes · prompt injection'],
 ['Serving','Docker · FastAPI · latency · CI']
];
const SYSTEM_DESIGN = ['Design a RAG chatbot over company documents.','Design an email-triage agent with human approval.','Design an eval pipeline for an LLM feature.','Design a semantic search service for 1M documents.'];

const FLAGSHIPS = [
 ['ml-foundations','Weeks 1–4','NumPy, Pandas, classical ML and a from-scratch neural net with notebooks','README with results table, 3 insights, a CIFAR-10 curve and a mini GPT sample.'],
 ['rag-assistant (v2)','Weeks 5–6','Qdrant plus LlamaIndex with hybrid search, a reranker, FastAPI and an eval report','30–50 question eval with before/after numbers and an architecture diagram.'],
 ['Envoy agent','Week 7','LangGraph agent with human approval, an MCP tool server and LangSmith traces','Prompt-injection test results and an approval-queue demo.'],
 ['Serving layer','Week 8','FastAPI plus Docker Compose, Ollama option and GitHub Actions CI','`docker compose up` works from a fresh clone; live demo link.']
];
const PINNED = ['Agent-Guard','Ouroboros','DevMate-finetuning','rag-assistant','Envoy','ml-foundations'];
const README_PARTS = ['What it does (one sentence and a screenshot or GIF)','Architecture diagram','How to run it (copy-paste commands)','Results (metrics table)','What I would improve next'];
const JOB_ROLES = ['AI Engineer','GenAI Engineer','LLM Engineer','Applied AI Engineer','Junior ML Engineer','AI Intern','Software Engineer (AI)'];
const JOB_ROUTINE = [['Mon–Fri','Apply to 5 roles (quality over copy-paste)'],['Tue and Thu','Send 3 cold messages to engineers or recruiters'],['Saturday','Follow up on applications older than 7 days'],['Sunday','Update the tracker and the resume']];
const INTERVIEW_ROUNDS = ['Aptitude','Coding','Technical','Project deep-dive','HR'];
const KICKOFF = [
 ['Create the `ml-foundations` repo and make the first commit tonight','Projects',45,'Public repo with README stub, pyproject.toml and .gitignore. One commit counts for today.'],
 ['Set up Python 3.12, a virtual environment, Git, Bash and the GitHub CLI','Practice',60,'Check `python --version`, `git --version`, `gh auth status`. Fix anything that fails.'],
 ['Repo clean-up: pin 6 repos and archive or hide the rest','Projects',40,'Pin Agent-Guard, Ouroboros, DevMate-finetuning, rag-assistant, Envoy and ml-foundations.'],
 ['Aptitude baseline: one 30-question timed set','Aptitude',45,'Use IndiaBix or PrepInsta. Log your score as the week-0 baseline.'],
 ['Read the plan and set up Week 1','Planning',30,'Skim the ground rules and the Week 1 page in this app.']
];
const GROUND_RULES = ['AI/ML only. Python is the only language.','One commit every day.','A Sunday gate: every week ends with something shipped.','Math just in time, never in advance.','Teach each topic back in 90 seconds.','32 hours a week: Learn 80, Build 100, Aptitude 30, Interview 30 each weekday.'];

/* Side lane: free Claude Academy courses and an n8n automation track. Hours come from the Academy course cards; links marked c:1 were seen in a web search, the rest point at the course catalogue. */
const ACADEMY_HOME='https://anthropic.skilljar.com/';
const ACADEMY=[
 {id:'cc101',t:'Claude Code 101',why:'Daily build workflow',weeks:[1,2],h:1.5,u:ACADEMY_HOME},
 {id:'cca',t:'Claude Code in Action',why:'Hooks, headless runs, scheduled routines, GitHub review',weeks:[3],h:1,u:'https://anthropic.skilljar.com/claude-code-in-action',c:1},
 {id:'mcp',t:'Introduction to Model Context Protocol',why:'Connect tools to Claude; n8n can act as an MCP client',weeks:[3],h:1,u:ACADEMY_HOME},
 {id:'api',t:'Building with the Claude API',why:'Core of your LLM projects (long: 67 lessons)',weeks:[3,4],h:9,u:ACADEMY_HOME},
 {id:'tool',t:'Tool use with the Messages API',why:'How agents call tools',weeks:[4],h:1.5,u:ACADEMY_HOME},
 {id:'evals',t:'Introduction to evals',why:'Pairs with the Ragas and evaluation work',weeks:[5],h:1,u:ACADEMY_HOME},
 {id:'skills',t:'Introduction to agent skills',why:'Reusable automation',weeks:[],h:1,u:ACADEMY_HOME},
 {id:'sub',t:'Introduction to subagents',why:'Split big jobs across agents',weeks:[],h:0.75,u:ACADEMY_HOME},
 {id:'mcp2',t:'Model Context Protocol: Advanced topics',why:'Production MCP servers',weeks:[],h:1.5,u:ACADEMY_HOME}
];
const N8N_DOCS='https://docs.n8n.io/';
const N8N_STAGES=[
 {n:1,t:'Triggers, nodes, expressions, credentials',build:'A webhook receives a Momentum check-in and writes it to a Google Sheet.',h:3,weeks:[3]},
 {n:2,t:'HTTP requests, JSON, error branches, retries',build:'A daily job-board fetch with de-duplication.',h:4,weeks:[4]},
 {n:3,t:'An LLM node with a structured prompt',build:'Claude scores each job against your roles and cities and returns JSON.',h:4,weeks:[4]},
 {n:4,t:'AI Agent node with tools and memory',build:'An agent drafts a tailored follow-up email for a job you mark as applied (you approve before anything is sent).',h:5,weeks:[5]},
 {n:5,t:'MCP client and server nodes',build:'Expose your job tracker to Claude as a tool.',h:4,weeks:[6,7,8]},
 {n:6,t:'Evaluation and guardrails',build:'A test set of 20 jobs, track false positives, and a human approval step before any email goes out.',h:4,weeks:[6,7,8]},
 {n:7,t:'Deploy and monitor',build:'Self-host on a small VPS and send error alerts to Telegram.',h:4,weeks:[]}
];
