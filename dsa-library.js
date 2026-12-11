/* Built-in DSA problem library for Momentum.
   Each row: [LeetCode slug, name, difficulty]. The link is https://leetcode.com/problems/<slug>/.
   Premium-only problems are left out so every link opens without a subscription.
   Problems are grouped by topic and ordered roughly easy -> hard inside each topic. */
const DSA_TOPICS = [
 'Arrays & Hashing','Two Pointers','Sliding Window','Stack','Binary Search','Linked List','Trees',
 'Heap / Priority Queue','Backtracking','Tries','Graphs','1-D DP','2-D DP','Greedy','Intervals','Math & Bit Manipulation'
];
const DSA_LIBRARY = (() => {
 const D = {E:'Easy', M:'Medium', H:'Hard'};
 const group = (topic, rows) => rows.map(r => [r[0], r[1], topic, D[r[2]]]);
 return [
  ...group('Arrays & Hashing', [
   ['contains-duplicate','Contains Duplicate','E'],['valid-anagram','Valid Anagram','E'],['two-sum','Two Sum','E'],
   ['majority-element','Majority Element','E'],['group-anagrams','Group Anagrams','M'],['top-k-frequent-elements','Top K Frequent Elements','M'],
   ['product-of-array-except-self','Product of Array Except Self','M'],['valid-sudoku','Valid Sudoku','M'],['longest-consecutive-sequence','Longest Consecutive Sequence','M']]),
  ...group('Two Pointers', [
   ['valid-palindrome','Valid Palindrome','E'],['move-zeroes','Move Zeroes','E'],['remove-duplicates-from-sorted-array','Remove Duplicates from Sorted Array','E'],
   ['two-sum-ii-input-array-is-sorted','Two Sum II - Input Array Is Sorted','M'],['3sum','3Sum','M'],['container-with-most-water','Container With Most Water','M'],['trapping-rain-water','Trapping Rain Water','H']]),
  ...group('Sliding Window', [
   ['best-time-to-buy-and-sell-stock','Best Time to Buy and Sell Stock','E'],['maximum-average-subarray-i','Maximum Average Subarray I','E'],
   ['longest-substring-without-repeating-characters','Longest Substring Without Repeating Characters','M'],['longest-repeating-character-replacement','Longest Repeating Character Replacement','M'],
   ['permutation-in-string','Permutation in String','M'],['minimum-window-substring','Minimum Window Substring','H'],['sliding-window-maximum','Sliding Window Maximum','H']]),
  ...group('Stack', [
   ['valid-parentheses','Valid Parentheses','E'],['min-stack','Min Stack','M'],['evaluate-reverse-polish-notation','Evaluate Reverse Polish Notation','M'],
   ['generate-parentheses','Generate Parentheses','M'],['daily-temperatures','Daily Temperatures','M'],['car-fleet','Car Fleet','M'],['largest-rectangle-in-histogram','Largest Rectangle in Histogram','H']]),
  ...group('Binary Search', [
   ['binary-search','Binary Search','E'],['search-a-2d-matrix','Search a 2D Matrix','M'],['koko-eating-bananas','Koko Eating Bananas','M'],
   ['find-minimum-in-rotated-sorted-array','Find Minimum in Rotated Sorted Array','M'],['search-in-rotated-sorted-array','Search in Rotated Sorted Array','M'],
   ['time-based-key-value-store','Time Based Key-Value Store','M'],['median-of-two-sorted-arrays','Median of Two Sorted Arrays','H']]),
  ...group('Linked List', [
   ['reverse-linked-list','Reverse Linked List','E'],['merge-two-sorted-lists','Merge Two Sorted Lists','E'],['linked-list-cycle','Linked List Cycle','E'],
   ['reorder-list','Reorder List','M'],['remove-nth-node-from-end-of-list','Remove Nth Node From End of List','M'],['copy-list-with-random-pointer','Copy List with Random Pointer','M'],
   ['add-two-numbers','Add Two Numbers','M'],['find-the-duplicate-number','Find the Duplicate Number','M'],['lru-cache','LRU Cache','M'],
   ['merge-k-sorted-lists','Merge k Sorted Lists','H'],['reverse-nodes-in-k-group','Reverse Nodes in k-Group','H']]),
  ...group('Trees', [
   ['invert-binary-tree','Invert Binary Tree','E'],['maximum-depth-of-binary-tree','Maximum Depth of Binary Tree','E'],['diameter-of-binary-tree','Diameter of Binary Tree','E'],
   ['balanced-binary-tree','Balanced Binary Tree','E'],['same-tree','Same Tree','E'],['subtree-of-another-tree','Subtree of Another Tree','E'],
   ['lowest-common-ancestor-of-a-binary-search-tree','Lowest Common Ancestor of a Binary Search Tree','M'],['binary-tree-level-order-traversal','Binary Tree Level Order Traversal','M'],
   ['binary-tree-right-side-view','Binary Tree Right Side View','M'],['count-good-nodes-in-binary-tree','Count Good Nodes in Binary Tree','M'],['validate-binary-search-tree','Validate Binary Search Tree','M'],
   ['kth-smallest-element-in-a-bst','Kth Smallest Element in a BST','M'],['construct-binary-tree-from-preorder-and-inorder-traversal','Construct Binary Tree from Preorder and Inorder Traversal','M'],
   ['binary-tree-maximum-path-sum','Binary Tree Maximum Path Sum','H'],['serialize-and-deserialize-binary-tree','Serialize and Deserialize Binary Tree','H']]),
  ...group('Heap / Priority Queue', [
   ['kth-largest-element-in-a-stream','Kth Largest Element in a Stream','E'],['last-stone-weight','Last Stone Weight','E'],['k-closest-points-to-origin','K Closest Points to Origin','M'],
   ['kth-largest-element-in-an-array','Kth Largest Element in an Array','M'],['task-scheduler','Task Scheduler','M'],['design-twitter','Design Twitter','M'],['find-median-from-data-stream','Find Median from Data Stream','H']]),
  ...group('Backtracking', [
   ['subsets','Subsets','M'],['combination-sum','Combination Sum','M'],['permutations','Permutations','M'],['subsets-ii','Subsets II','M'],['combination-sum-ii','Combination Sum II','M'],
   ['word-search','Word Search','M'],['palindrome-partitioning','Palindrome Partitioning','M'],['letter-combinations-of-a-phone-number','Letter Combinations of a Phone Number','M'],['n-queens','N-Queens','H']]),
  ...group('Tries', [
   ['implement-trie-prefix-tree','Implement Trie (Prefix Tree)','M'],['design-add-and-search-words-data-structure','Design Add and Search Words Data Structure','M'],['word-search-ii','Word Search II','H']]),
  ...group('Graphs', [
   ['number-of-islands','Number of Islands','M'],['max-area-of-island','Max Area of Island','M'],['clone-graph','Clone Graph','M'],['pacific-atlantic-water-flow','Pacific Atlantic Water Flow','M'],
   ['surrounded-regions','Surrounded Regions','M'],['rotting-oranges','Rotting Oranges','M'],['course-schedule','Course Schedule','M'],['course-schedule-ii','Course Schedule II','M'],
   ['redundant-connection','Redundant Connection','M'],['word-ladder','Word Ladder','H']]),
  ...group('1-D DP', [
   ['climbing-stairs','Climbing Stairs','E'],['min-cost-climbing-stairs','Min Cost Climbing Stairs','E'],['house-robber','House Robber','M'],['house-robber-ii','House Robber II','M'],
   ['longest-palindromic-substring','Longest Palindromic Substring','M'],['palindromic-substrings','Palindromic Substrings','M'],['decode-ways','Decode Ways','M'],['coin-change','Coin Change','M'],
   ['maximum-product-subarray','Maximum Product Subarray','M'],['word-break','Word Break','M'],['longest-increasing-subsequence','Longest Increasing Subsequence','M'],['partition-equal-subset-sum','Partition Equal Subset Sum','M']]),
  ...group('2-D DP', [
   ['unique-paths','Unique Paths','M'],['longest-common-subsequence','Longest Common Subsequence','M'],['best-time-to-buy-and-sell-stock-with-cooldown','Best Time to Buy and Sell Stock with Cooldown','M'],
   ['coin-change-ii','Coin Change II','M'],['target-sum','Target Sum','M'],['interleaving-string','Interleaving String','M'],['edit-distance','Edit Distance','M'],
   ['burst-balloons','Burst Balloons','H'],['regular-expression-matching','Regular Expression Matching','H']]),
  ...group('Greedy', [
   ['maximum-subarray','Maximum Subarray','M'],['jump-game','Jump Game','M'],['jump-game-ii','Jump Game II','M'],['gas-station','Gas Station','M'],['hand-of-straights','Hand of Straights','M'],
   ['merge-triplets-to-form-target-triplet','Merge Triplets to Form Target Triplet','M'],['partition-labels','Partition Labels','M'],['valid-parenthesis-string','Valid Parenthesis String','M']]),
  ...group('Intervals', [
   ['merge-intervals','Merge Intervals','M'],['insert-interval','Insert Interval','M'],['non-overlapping-intervals','Non-overlapping Intervals','M']]),
  ...group('Math & Bit Manipulation', [
   ['happy-number','Happy Number','E'],['plus-one','Plus One','E'],['single-number','Single Number','E'],['number-of-1-bits','Number of 1 Bits','E'],['counting-bits','Counting Bits','E'],
   ['reverse-bits','Reverse Bits','E'],['missing-number','Missing Number','E'],['rotate-image','Rotate Image','M'],['spiral-matrix','Spiral Matrix','M'],['set-matrix-zeroes','Set Matrix Zeroes','M'],
   ['powx-n','Pow(x, n)','M'],['multiply-strings','Multiply Strings','M'],['sum-of-two-integers','Sum of Two Integers','M'],['reverse-integer','Reverse Integer','M']])
 ];
})();
const dsaUrl = slug => 'https://leetcode.com/problems/' + slug + '/';
const dsaProblem = row => ({id:'dsa-'+row[0],name:row[1],pattern:row[2],difficulty:row[3],status:'Not started',url:dsaUrl(row[0]),builtIn:true,lastPracticed:'',revisits:0});
