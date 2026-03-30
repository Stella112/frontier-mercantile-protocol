module eve_escrow::escrow {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use std::string::{String};

    /// Represents an active bounty escrow
    public struct BountyEscrow has key, store {
        id: UID,
        creator: address,
        bounty_id: String,
        balance: coin::Coin<SUI>,
    }

    /// Entry function for a pilot/creator to lock SUI into a bounty escrow
    public entry function accept_bounty(
        bounty_id: String,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        let escrow = BountyEscrow {
            id: object::new(ctx),
            creator: tx_context::sender(ctx),
            bounty_id,
            balance: payment,
        };

        // We make it a shared object so the admin/backend can finalize it later
        transfer::share_object(escrow);
    }

    /// Entry function to claim the bounty and disburse funds back 
    /// (For hackathon demo, we allow anyone to claim, but in prod this would be gated to an AdminCap)
    public entry function claim_bounty(
        mut escrow: BountyEscrow,
        ctx: &mut TxContext
    ) {
        let BountyEscrow { id, creator, bounty_id: _, balance } = escrow;

        object::delete(id);
        
        // Transfer the SUI back to the person who destroyed the smart assembly (or creator for demo)
        // In a real scenario, this would go to the `hunter` address provided by the verifier
        transfer::public_transfer(balance, tx_context::sender(ctx));
    }
}
