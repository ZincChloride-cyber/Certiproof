// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {IERC165} from "@openzeppelin/contracts/utils/introspection/IERC165.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title Credential Soulbound Token (SBT)
/// @notice Non-transferable credentials with issuer role, optional expiry, and revoke
contract CredentialSBT is ERC721, AccessControl {
    using Strings for uint256;

    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");

    struct Credential {
        string uri; // IPFS or HTTPS metadata uri
        uint64 issuedAt;
        uint64 expiresAt; // 0 = no expiry
        bool revoked;
    }

    // tokenId => data
    mapping(uint256 => Credential) private _credentials;

    uint256 private _nextId = 1;

    event Issued(uint256 indexed tokenId, address indexed to, string uri, uint64 expiresAt);
    event Revoked(uint256 indexed tokenId, address indexed by);

    error NotTransferable();
    error NotOwnerOrAdmin();
    error NotIssuer();
    error InvalidToken();

    constructor(string memory name_, string memory symbol_, address admin) ERC721(name_, symbol_) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    // ---- Soulbound overrides ----
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        // Block transfers; allow mint (from == address(0)) and burn (to == address(0))
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) revert NotTransferable();
        return super._update(to, tokenId, auth);
    }

    // Disable approvals via public functions, but keep internal _approve for clearing during burns
    function approve(address, uint256) public pure override {
        revert NotTransferable();
    }

    function setApprovalForAll(address, bool) public pure override {
        revert NotTransferable();
    }

    // ---- Core logic ----
    function mint(address to, string calldata uri, uint64 expiresAt) external onlyRole(ISSUER_ROLE) returns (uint256 tokenId) {
        tokenId = _nextId++;
        _safeMint(to, tokenId);
        _credentials[tokenId] = Credential({
            uri: uri,
            issuedAt: uint64(block.timestamp),
            expiresAt: expiresAt,
            revoked: false
        });
        emit Issued(tokenId, to, uri, expiresAt);
    }

    function revoke(uint256 tokenId) external {
        if (!hasRole(ISSUER_ROLE, msg.sender) && !hasRole(DEFAULT_ADMIN_ROLE, msg.sender)) revert NotIssuer();
        if (_ownerOf(tokenId) == address(0)) revert InvalidToken();
        _credentials[tokenId].revoked = true;
        emit Revoked(tokenId, msg.sender);
    }

    function burn(uint256 tokenId) external {
        if (ownerOf(tokenId) != msg.sender && !hasRole(DEFAULT_ADMIN_ROLE, msg.sender)) revert NotOwnerOrAdmin();
        _burn(tokenId);
        delete _credentials[tokenId];
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (_ownerOf(tokenId) == address(0)) revert InvalidToken();
        return _credentials[tokenId].uri;
    }

    function getCredential(uint256 tokenId) external view returns (Credential memory data, address owner) {
        if (_ownerOf(tokenId) == address(0)) revert InvalidToken();
        return (_credentials[tokenId], ownerOf(tokenId));
    }

    function isValid(uint256 tokenId) external view returns (bool) {
        if (_ownerOf(tokenId) == address(0)) return false;
        Credential memory c = _credentials[tokenId];
        if (c.revoked) return false;
        if (c.expiresAt != 0 && block.timestamp > c.expiresAt) return false;
        return true;
    }
}
